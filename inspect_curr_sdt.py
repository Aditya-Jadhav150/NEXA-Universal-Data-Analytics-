import docx

doc = docx.Document("nexa-analytics/SAMPLE_DOC.docx")
sdts = [e for e in doc._element.iter() if e.tag.endswith('sdt')]
sdt = sdts[0]

for p in sdt.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p'):
    texts = [t.text for t in p.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t') if t.text]
    print("SAMPLE_DOC SDT P:", " | ".join(texts))

print("\n--- Following paragraphs in SAMPLE_DOC ---")
for i, p in enumerate(doc.paragraphs):
    if "CHAPTER" in p.text and ("Design" in p.text or "Testing" in p.text or "Conclusion" in p.text):
        print(f"P{i:03d}: '{p.text}'")
