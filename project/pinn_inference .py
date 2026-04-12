import numpy as np
import torch
import torch.nn as nn


class PINN(nn.Module):
    def __init__(self, hidden=64, n_layers=4):
        super().__init__()
        layers = [nn.Linear(1, hidden), nn.Tanh()]
        for _ in range(n_layers - 1):
            layers += [nn.Linear(hidden, hidden), nn.Tanh()]
        layers += [nn.Linear(hidden, 2)]
        self.net = nn.Sequential(*layers)

    def forward(self, t):
        return self.net(t)


def run_pinn(ts, ras, decs, steps=4000):
    """
    ts   : list or array of timestamps in seconds
    ras  : list or array of RA values in degrees
    decs : list or array of Dec values in degrees

    Returns dict with keys:
        velocity_ra_arcsec  — RA angular velocity in arcsec/sec
        velocity_dec_arcsec — Dec angular velocity in arcsec/sec
        velocity_total      — total angular speed in arcsec/sec
        trajectory          — list of {t, ra, dec} dicts (200 points)
        converged           — bool
        final_loss          — float
    """
    ts   = np.array(ts,   dtype=np.float64)
    ras  = np.array(ras,  dtype=np.float64)
    decs = np.array(decs, dtype=np.float64)

    # Normalize
    t_min,  t_max  = ts.min(),   ts.max()
    ra_min, ra_max = ras.min(),  ras.max()
    dc_min, dc_max = decs.min(), decs.max()

    def norm_t(t):    return (t  - t_min)  / (t_max  - t_min  + 1e-9)
    def norm_ra(r):   return (r  - ra_min) / (ra_max  - ra_min + 1e-9)
    def norm_dc(d):   return (d  - dc_min) / (dc_max  - dc_min + 1e-9)
    def denorm_ra(r): return r * (ra_max - ra_min) + ra_min
    def denorm_dc(d): return d * (dc_max - dc_min) + dc_min

    t_n  = norm_t(ts)
    ra_n = norm_ra(ras)
    dc_n = norm_dc(decs)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model  = PINN().to(device)
    opt    = torch.optim.Adam(model.parameters(), lr=1e-3)

    t_obs_t  = torch.tensor(t_n,  dtype=torch.float32).unsqueeze(1).to(device)
    ra_obs_t = torch.tensor(ra_n, dtype=torch.float32).unsqueeze(1).to(device)
    dc_obs_t = torch.tensor(dc_n, dtype=torch.float32).unsqueeze(1).to(device)
    xy_obs   = torch.cat([ra_obs_t, dc_obs_t], dim=1)

    t_col = torch.linspace(0, 1, 60, dtype=torch.float32,
                           requires_grad=True).unsqueeze(1).to(device)

    final_loss = None
    for step in range(steps):
        opt.zero_grad()
        pred      = model(t_obs_t)
        data_loss = ((pred - xy_obs) ** 2).mean()
        pos  = model(t_col)
        ones = torch.ones_like(pos)
        vel  = torch.autograd.grad(pos, t_col, grad_outputs=ones,
                                   create_graph=True, retain_graph=True)[0]
        acc  = torch.autograd.grad(vel, t_col,
                                   grad_outputs=torch.ones_like(vel),
                                   create_graph=True, retain_graph=True)[0]
        phys_loss = (acc ** 2).mean()
        loss = data_loss + 0.05 * phys_loss
        loss.backward()
        opt.step()
        final_loss = loss.item()

    # Velocity via finite difference at t=0.5
    model.eval()
    dt_norm = 1e-4
    t_a = torch.tensor([[0.5 - dt_norm]], dtype=torch.float32).to(device)
    t_b = torch.tensor([[0.5 + dt_norm]], dtype=torch.float32).to(device)
    with torch.no_grad():
        pos_a = model(t_a).cpu().numpy()[0]
        pos_b = model(t_b).cpu().numpy()[0]

    dra_norm = (pos_b[0] - pos_a[0]) / (2 * dt_norm)
    ddc_norm = (pos_b[1] - pos_a[1]) / (2 * dt_norm)
    t_scale  = t_max  - t_min
    ra_scale = ra_max - ra_min
    dc_scale = dc_max - dc_min

    vel_ra  = abs(dra_norm * ra_scale / (t_scale + 1e-9)) * 3600
    vel_dec = abs(ddc_norm * dc_scale / (t_scale + 1e-9)) * 3600
    vel_tot = float(np.sqrt(vel_ra**2 + vel_dec**2))

    # Trajectory: 200 points
    t_pred_n = torch.linspace(0, 1, 200).unsqueeze(1).to(device)
    with torch.no_grad():
        pred_n = model(t_pred_n).cpu().numpy()
    ts_pred  = np.linspace(t_min, t_max, 200)
    ra_pred  = denorm_ra(pred_n[:, 0])
    dec_pred = denorm_dc(pred_n[:, 1])

    trajectory = [
        {"t": round(float(ts_pred[i]), 2),
         "ra": round(float(ra_pred[i]), 6),
         "dec": round(float(dec_pred[i]), 6)}
        for i in range(200)
    ]

    return {
        "velocity_ra_arcsec" : round(float(vel_ra),  4),
        "velocity_dec_arcsec": round(float(vel_dec), 4),
        "velocity_total"     : round(vel_tot, 4),
        "trajectory"         : trajectory,
        "converged"          : final_loss < 0.01,
        "final_loss"         : round(float(final_loss), 8)
    }
