from reportlab.platypus import SimpleDocTemplate, Paragraph, Image
from reportlab.lib.styles import getSampleStyleSheet

def generate_pdf(path, stats):
    doc = SimpleDocTemplate(path)
    styles = getSampleStyleSheet()
    content = []

    content.append(Paragraph("<b>Image Change Analysis Report</b>", styles["Title"]))

    for k, v in stats.items():
        content.append(Paragraph(f"{k}: {v}", styles["Normal"]))

    doc.build(content)
