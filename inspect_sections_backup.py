"""
Deep inspect of SAMPLE_DOC_ORIGINAL_BACKUP.docx sections, headers, footers, and page numbers.
"""
import docx
import zipfile
import xml.etree.ElementTree as ET

doc = docx.Document("nexa-analytics/SAMPLE_DOC_ORIGINAL_BACKUP.docx")
print(f"Total sections in ORIGINAL_BACKUP: {len(doc.sections)}")

ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

for idx, s in enumerate(doc.sections):
    sectPr = s._sectPr
    # Margins
    top = s.top_margin.pt
    bottom = s.bottom_margin.pt
    left = s.left_margin.pt
    right = s.right_margin.pt
    
    # Page numbering in sectPr
    pgNumType = sectPr.find('w:pgNumType', ns)
    fmt = pgNumType.get('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}fmt') if pgNumType is not None else 'None'
    start = pgNumType.get('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}start') if pgNumType is not None else 'None'
    
    # Header paragraphs
    hdr_p = [p.text.strip() for p in s.header.paragraphs if p.text.strip()]
    
    # Footer paragraphs
    ftr_p = [p.text.strip() for p in s.footer.paragraphs if p.text.strip()]
    
    # Inspect raw footer XML to see fields like PAGE, NUMPAGES, Dept. of IT
    ftr_xml_snippets = []
    for ftr_part in [s.footer]:
        for p in ftr_part.paragraphs:
            xml_str = p._p.xml
            if 'PAGE' in xml_str or 'Dept' in xml_str:
                ftr_xml_snippets.append(p.text.strip())
                
    print(f"Section {idx:02d} | Margins: T={top:.1f}, B={bottom:.1f}, L={left:.1f}, R={right:.1f} pt | pgNum: fmt={fmt}, start={start} | Footer: {ftr_p}")
