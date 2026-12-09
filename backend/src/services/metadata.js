import exifr from 'exifr';

// Text markers that AI tools / content-credential systems leave inside image files.
const AI_MARKERS = [
  { re: /c2pa/i, label: 'C2PA Content Credentials manifest found' },
  { re: /compositeWithTrainedAlgorithmicMedia/i, label: 'IPTC tag: composite with AI-generated media' },
  { re: /trainedAlgorithmicMedia/i, label: 'IPTC tag: AI-generated (trained algorithmic media)' },
  { re: /midjourney/i, label: 'Midjourney signature' },
  { re: /DALL[·\-. ]?E/i, label: 'OpenAI DALL-E signature' },
  { re: /stable[\s_-]?diffusion|SDXL|ComfyUI|automatic1111/i, label: 'Stable Diffusion signature' },
  { re: /Steps: \d+, Sampler:/, label: 'Stable Diffusion generation parameters' },
  { re: /Adobe Firefly/i, label: 'Adobe Firefly signature' },
  { re: /Google (?:Imagen|Gemini)|SynthID/i, label: 'Google AI image signature' },
  { re: /Leonardo\.?ai|ideogram|NovelAI|Bing Image Creator/i, label: 'AI image generator signature' },
];

export async function inspectMetadata(buffer) {
  const raw = buffer.toString('latin1');
  const aiMarkers = [...new Set(AI_MARKERS.filter((m) => m.re.test(raw)).map((m) => m.label))];

  let exif = null;
  try {
    exif = await exifr.parse(buffer, { tiff: true, exif: true, xmp: true, iptc: true, gps: true });
  } catch {
    exif = null;
  }

  const camera = [exif?.Make, exif?.Model].filter(Boolean).join(' ').trim() || null;
  const software = exif?.Software || exif?.CreatorTool || null;
  const capturedAt = exif?.DateTimeOriginal || exif?.CreateDate || null;
  const hasGps = exif?.latitude != null && exif?.longitude != null;

  const softwareLooksAI = software && AI_MARKERS.some((m) => m.re.test(String(software)));
  if (softwareLooksAI && !aiMarkers.includes(`Editing software: ${software}`)) aiMarkers.push(`Editing software: ${software}`);

  let verdict;
  if (aiMarkers.length) verdict = 'AI / content-credential markers found inside the file';
  else if (camera) verdict = 'Camera data present - suggests a real photo taken on a device';
  else if (exif) verdict = 'Some metadata present, but no camera or AI markers';
  else verdict = 'No metadata - usually stripped by social apps or screenshots, so this is not proof either way';

  return {
    hasMetadata: Boolean(exif) || aiMarkers.length > 0,
    camera,
    software,
    capturedAt: capturedAt ? new Date(capturedAt).toISOString() : null,
    hasGps,
    aiMarkers,
    verdict,
  };
}
