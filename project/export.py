import csv
import json
import os
from pathlib import Path
from datetime import datetime


def export_csv(detection_result: dict, output_path: str) -> str:
    """Write detection results to a flat CSV file."""
    rows = []

    # Header info
    rows.append(["AstroScan Detection Export"])
    rows.append(["Generated", datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")])
    rows.append([])

    # Candidates
    rows.append(["candidate_id", "label", "confidence",
                 "mean_x", "mean_y", "motion_px", "total_brightness"])
    candidates = detection_result.get("candidates", [])
    for i, c in enumerate(candidates):
        rows.append([
            i + 1,
            c.get("label", ""),
            c.get("confidence", ""),
            c.get("mean_x", ""),
            c.get("mean_y", ""),
            c.get("motion_px", ""),
            c.get("total_bright", "")
        ])

    rows.append([])

    # Trajectory
    rows.append(["t_sec", "ra_deg", "dec_deg"])
    for point in detection_result.get("trajectory", []):
        rows.append([point.get("t"), point.get("ra"), point.get("dec")])

    with open(output_path, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerows(rows)

    return output_path


def export_pdf(detection_result: dict, output_path: str) -> str:
    """Generate a simple PDF report using reportlab."""
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table
        from reportlab.lib import colors
    except ImportError:
        raise ImportError("Run: pip install reportlab")

    doc    = SimpleDocTemplate(output_path, pagesize=A4)
    styles = getSampleStyleSheet()
    story  = []

    # Title
    story.append(Paragraph("AstroScan Detection Report", styles["Title"]))
    story.append(Spacer(1, 12))
    story.append(Paragraph(
        f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}",
        styles["Normal"]))
    story.append(Spacer(1, 20))

    # Summary
    story.append(Paragraph("Detection Summary", styles["Heading2"]))
    candidates = detection_result.get("candidates", [])
    story.append(Paragraph(f"Total candidates detected: {len(candidates)}",
                            styles["Normal"]))
    story.append(Spacer(1, 12))

    # Candidates table
    if candidates:
        story.append(Paragraph("Candidates", styles["Heading2"]))
        table_data = [["#", "Label", "Confidence", "Motion (px)", "Brightness"]]
        for i, c in enumerate(candidates):
            table_data.append([
                str(i + 1),
                c.get("label", ""),
                str(c.get("confidence", "")),
                str(c.get("motion_px", "")),
                str(c.get("total_bright", ""))
            ])
        t = Table(table_data)
        t.setStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.darkblue),
            ("TEXTCOLOR",  (0, 0), (-1, 0), colors.white),
            ("GRID",       (0, 0), (-1, -1), 0.5, colors.grey),
            ("FONTSIZE",   (0, 0), (-1, -1), 9),
        ])
        story.append(t)
        story.append(Spacer(1, 12))

    # Velocity
    vel = detection_result.get("velocity_total")
    if vel:
        story.append(Paragraph("Physics Estimate", styles["Heading2"]))
        story.append(Paragraph(f"Total angular velocity: {vel} arcsec/sec",
                                styles["Normal"]))
        story.append(Spacer(1, 12))

    # AI explanation
    explanation = detection_result.get("explanation")
    if explanation:
        story.append(Paragraph("AI Analysis", styles["Heading2"]))
        story.append(Paragraph(explanation, styles["Normal"]))

    doc.build(story)
    return output_path