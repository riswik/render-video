import os, json, re
os.environ.setdefault("HF_HOME", os.path.expanduser("~/workspace/tools/repo-tests/whisperx/hf-cache"))
import whisperx
import whisperx.alignment as _al
class _Splitter:
    def span_tokenize(self, text):
        spans=[]; start=0
        for m in re.finditer(r"[.!?]\s+", text):
            spans.append((start, m.start()+1)); start=m.end()
        spans.append((start, len(text))); return spans
_al.nltk_load = lambda *a, **k: _Splitter()
base = os.path.expanduser("~/workspace/video-projects/penumpang-terakhir")
audio = whisperx.load_audio(f"{base}/public/narasi.mp3")
text = open(f"{base}/scripts/narasi.txt").read().strip()
# split into sentence segments with proportional timing for better alignment
sents = re.split(r"(?<=[.!?])\s+", text)
total = len(audio)/16000
segs=[]; t=0.0
for s in sents:
    dur = total * len(s)/len(text)
    segs.append({"text":s,"start":t,"end":min(total,t+dur)}); t+=dur
model_a, metadata = whisperx.load_align_model(language_code="id", device="cpu")
result = whisperx.align(segs, model_a, metadata, audio, "cpu", return_char_alignments=False)
words = result["word_segments"]
print("words", len(words), "of", len(text.split()))
json.dump(words, open(f"{base}/src/words.json","w"), ensure_ascii=False, indent=1)
