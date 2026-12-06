import docx

doc = docx.Document("nexa-analytics/SAMPLE_DOC_ORIGINAL_BACKUP.docx")
for i in range(152, 163):
    p = doc.paragraphs[i]
    numPr = p._p.xpath('.//w:numPr')
    num_info = ""
    if numPr:
        numId = numPr[0].xpath('./w:numId/@w:val')
        ilvl = numPr[0].xpath('./w:ilvl/@w:val')
        num_info = f"numPr(id={numId}, ilvl={ilvl})"
    print(f"P{i:03d} [{p.style.name}] {num_info:20s}: '{p.text}'")
