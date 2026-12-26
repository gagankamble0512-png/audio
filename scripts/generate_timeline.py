import json
import os

ROOT = "/home/antigravity/gagankamble0512-png/audio"
DURATION = 238.296
FPS = 30
TOTAL_FRAMES = round(DURATION * FPS)  # 7149 frames (238.300s)

# 6 Chapters aligned strictly to the Hindi narration transitions
CHAPTERS = [
    {"number": 1, "title": "रहस्य", "start": 0.0, "end": 35.5},
    {"number": 2, "title": "बचपन और सूर्य", "start": 35.5, "end": 73.2},
    {"number": 3, "title": "समुद्र लांघना", "start": 73.2, "end": 96.8},
    {"number": 4, "title": "सीता का आशीर्वाद", "start": 96.8, "end": 136.6},
    {"number": 5, "title": "भीम और पूँछ", "start": 136.6, "end": 173.1},
    {"number": 6, "title": "प्रमाण और संदेश", "start": 173.1, "end": DURATION},
]

# 4-second Curiosity Break right at the natural pause (116.77 - 117.78) dead-center of the video!
CURIOSITY_BREAK = {"start": 116.7, "end": 120.7}

# Verified, clean, natural Devanagari Hindi subtitles synced precisely to Whisper timestamps
SUBTITLES = [
    (0.0, 2.8, "क्या भगवान हनुमान आज भी जीवित हैं?"),
    (2.8, 5.4, "सोचिए... आधी रात का समय है,"),
    (5.8, 8.0, "हिमालय की एक शांत घाटी,"),
    (8.1, 11.1, "चारों ओर बर्फ और गहरा सन्नाटा।"),
    (11.6, 14.9, "तभी कहीं दूर से एक धीमी आवाज़ आती है—"),
    (15.2, 19.2, "राम... राम... राम..."),
    (19.4, 23.2, "करोड़ों भक्तों का विश्वास है कि ये आवाज़ आज भी गूँजती है,"),
    (23.5, 26.9, "और इसे जपने वाले हैं पवनपुत्र हनुमान।"),
    (27.2, 29.1, "पर क्या आज भी ये सच है?"),
    (29.3, 31.6, "आज हम जानेंगे कि ग्रंथ क्या कहते हैं,"),
    (31.7, 33.4, "मान्यताएँ क्या कहती हैं,"),
    (33.5, 35.4, "और प्रमाण क्या कहते हैं।"),

    (35.6, 38.0, "कहानी शुरू होती है उनके बचपन से।"),
    (38.2, 43.0, "माता अंजनी के पुत्र नन्हे हनुमान ने आकाश में उगते सूरज को देखा।"),
    (43.2, 46.0, "उन्हें लगा कि ये कोई पका हुआ फल है,"),
    (46.0, 49.1, "और वे उसे पकड़ने के लिए आकाश में उड़ चले।"),
    (49.2, 50.6, "देवता घबरा गए।"),
    (50.6, 53.0, "इंद्र ने अपना वज्र चलाया,"),
    (53.1, 55.2, "जो बालक की ठोड़ी पर लगा।"),
    (55.4, 57.7, "संस्कृत में ठोड़ी को 'हनु' कहते हैं,"),
    (57.9, 60.6, "और यहीं से उनका नाम पड़ा— हनुमान।"),
    (61.1, 63.8, "कथा कहती है कि पवनदेव क्रोधित हो गए,"),
    (64.0, 66.2, "और उन्होंने वायु रोक दी।"),
    (66.4, 69.3, "तब देवताओं ने बालक को अनेक वरदान दिए,"),
    (69.6, 72.9, "पर समय के साथ हनुमान अपनी शक्ति भूल गए।"),

    (73.2, 78.8, "वर्षों बाद जब माता सीता की खोज में वानर सेना समुद्र किनारे पहुँची,"),
    (79.1, 80.7, "तो सब निराश थे।"),
    (81.0, 82.9, "सामने था विशाल सागर—"),
    (83.5, 85.1, "पार कौन जाएगा?"),
    (85.5, 88.8, "तब जामवंत ने हनुमान को उनकी शक्ति याद दिलाई।"),
    (89.1, 92.8, "और फिर, हनुमान का रूप बढ़ने लगा।"),
    (93.3, 96.6, "एक ही छलांग में वे लंका की ओर उड़ चले।"),

    (97.0, 99.6, "अशोक वाटिका में उन्हें माता सीता मिलीं।"),
    (99.8, 101.8, "उन्होंने श्रीराम की अँगूठी दी,"),
    (101.9, 104.5, "और निराश सीता के मन में आशा जगाई।"),
    (104.9, 107.6, "गोस्वामी तुलसीदास की रामचरितमानस में,"),
    (107.8, 111.9, "सीता माता उन्हें अजर और अमर होने का आशीर्वाद देती हैं।"),
    (112.1, 114.4, "अजर— यानी जिसे बुढ़ापा न आए।"),
    (114.6, 116.8, "अमर— यानी जिसकी मृत्यु न हो।"),
    (117.6, 120.5, "रामायण की परंपरा में एक और प्रसंग है।"),
    (120.8, 123.3, "जब श्रीराम के पृथ्वी से विदा लेने का समय आया,"),
    (123.6, 126.2, "तो हनुमान ने धरती पर ही रहने को चुना।"),
    (126.5, 131.6, "उनकी इच्छा थी कि जब तक संसार में रामकथा कही जाए, तब तक वे जीवित रहें।"),
    (132.1, 134.8, "इसीलिए उन्हें 'चिरंजीवी' कहा जाता है।"),
    (135.1, 136.6, "अब चलते हैं अगले युग में।"),

    (137.0, 140.4, "महाभारत का समय है। पांडव वनवास में थे।"),
    (140.8, 143.6, "एक दिन भीम एक दिव्य फूल की खोज में निकले।"),
    (143.8, 146.0, "रास्ते में एक बूढ़ा वानर लेटा था,"),
    (146.2, 148.4, "और उसकी पूँछ रास्ता रोक रही थी।"),
    (148.9, 150.5, "भीम ने कहा— अपनी पूँछ हटाओ।"),
    (150.9, 154.2, "वानर ने कहा— मैं बूढ़ा हूँ, तुम्हीं हटा दो।"),
    (154.7, 158.8, "भीम ने पूरी ताकत लगा दी, पर पूँछ हिली तक नहीं।"),
    (159.2, 164.6, "तब भीम समझ गए कि यह कोई साधारण वानर नहीं, स्वयं हनुमान थे।"),
    (165.0, 167.9, "मान्यता यह भी है कि कुरुक्षेत्र के युद्ध में,"),
    (168.0, 170.9, "हनुमान अर्जुन के रथ की ध्वजा पर विराजमान रहे।"),
    (171.1, 173.1, "और कहानी यहीं खत्म नहीं होती।"),

    (173.4, 178.6, "लोक परंपरा कहती है कि सदियों बाद तुलसीदास जी को भी उनके दर्शन हुए।"),
    (179.0, 183.8, "आज भी कई लोग मानते हैं कि वे हिमालय के गंधमादन क्षेत्र में तपस्या करते हैं,"),
    (183.9, 188.3, "और जहाँ भी रामकथा होती है, वहाँ किसी न किसी रूप में पहुँच जाते हैं।"),
    (188.7, 191.4, "तो क्या इसका कोई वैज्ञानिक प्रमाण है?"),
    (191.8, 196.9, "सच यह है कि नहीं, अब तक ऐसा कोई प्रमाण नहीं मिला है।"),
    (197.2, 200.2, "इंटरनेट पर घूमने वाले विशाल पदचिह्न हों,"),
    (200.3, 203.2, "या रहस्यमयी तस्वीरें— इनसे कुछ साबित नहीं होता।"),
    (203.6, 208.5, "यह आस्था का विषय है, और आस्था को हर बार प्रयोगशाला में नहीं तोला जाता।"),
    (208.9, 212.2, "शायद असली प्रश्न यह नहीं कि हनुमान कहाँ हैं?"),
    (212.5, 216.5, "असली प्रश्न यह है कि उनके गुण हमारे भीतर कहाँ हैं?"),
    (216.8, 219.4, "जब आप डर के बावजूद आगे बढ़ते हैं,"),
    (219.6, 222.5, "जब आप बिना स्वार्थ किसी की मदद करते हैं,"),
    (222.7, 225.8, "जब आप शक्तिशाली होकर भी विनम्र रहते हैं—"),
    (226.1, 228.8, "तब हनुमान की कथा जीवित रहती है।"),
    (229.2, 232.6, "आप क्या मानते हैं? अपनी बात कमेंट में ज़रूर लिखें।"),
    (232.7, 235.4, "और ऐसी ही कथाओं के लिए चैनल से जुड़े रहें।"),
    (235.7, DURATION, "जय श्री राम! जय हनुमान!"),
]

CAMERA_CYCLE = [
    "zoom_in",
    "pan_right",
    "zoom_out",
    "tilt_up",
    "push_left",
    "pan_left",
    "push_right",
    "tilt_down",
]


def chapter_at(t):
    for ch in CHAPTERS:
        if ch["start"] <= t < ch["end"]:
            return ch["number"]
    return CHAPTERS[-1]["number"]


def pick_scene(t, idx):
    """Map every 2-second shot precisely to what is being narrated at time t."""
    # Chapter 1: रहस्य (0 - 35.5)
    if t < 4.0:
        return ("mystery_hanuman", "warm", "Opening question: Is Hanuman still alive?", False, False)
    if t < 11.5:
        return ("mystery_mountains_dawn", "storm", "Midnight quiet Himalayan snowy valley", idx % 2 == 1, False)
    if t < 19.3:
        return ("mystery_eye_cosmic", "dark" if t < 15.2 else "warm", "Distant chanting: Ram... Ram... Ram...", False, False)
    if t < 27.0:
        return ("mystery_hanuman", "temple", "Millions of devotees believe the chant echoes", idx % 2 == 1, False)
    if t < 35.5:
        seq = ["mystery_eye_cosmic", "footprint_scroll_proof", "mystery_mountains_dawn", "mystery_hanuman"]
        return (seq[idx % len(seq)], "warm", "Scriptures, beliefs, and proof", False, False)

    # Chapter 2: बचपन और सूर्य (35.5 - 73.2)
    if t < 43.2:
        return ("bal_hanuman_sun_leap" if idx % 2 == 0 else "mystery_mountains_dawn", "dawn", "Young Hanuman sees the rising sun", False, False)
    if t < 49.2:
        return ("bal_hanuman_sun_close" if idx % 2 == 0 else "bal_hanuman_sun_leap", "dawn", "Reaches up thinking sun is a ripe fruit", False, False)
    if t < 55.6:
        return ("indra_vajra_storm", "storm", "Devas panic; Indra hurls the Vajra!", False, True)
    if t < 61.2:
        return ("bal_hanuman_sun_close", "warm", "Hit on chin (Hanu) -> named Hanuman", False, False)
    if t < 66.5:
        return ("bal_hanuman_fall_vayu", "storm", "Angry Vayu stops wind, shelters child", False, False)
    if t < 73.2:
        return ("devas_blessing_mandala" if idx % 2 == 0 else "mystery_hanuman", "temple", "Devas bless child; power forgotten over time", False, False)

    # Chapter 3: समुद्र लांघना (73.2 - 96.8)
    if t < 85.2:
        seq = ["hanuman_ocean_launch", "mystery_mountains_dawn", "lanka_horizon_approach"]
        return (seq[idx % len(seq)], "ocean", "Vanara sena despairs at vast ocean shore", False, False)
    if t < 93.0:
        return ("hanuman_vishwaroop" if idx % 2 == 0 else "devas_blessing_mandala", "dawn", "Jambavan reminds Hanuman; giant form rises", False, False)
    if t < 96.8:
        return ("hanuman_ocean_fly_wide" if idx % 2 == 0 else "hanuman_ocean_fly_close", "ocean", "Single mighty leap soaring toward Lanka", False, False)

    # Chapter 4: सीता का आशीर्वाद (96.8 - 136.6)
    if t < 105.0:
        return ("ashok_vatika_sita" if idx % 2 == 0 else "sita_blessing_hanuman", "garden", "Ashok Vatika: meeting Mata Sita, Rama's ring", False, False)
    if t < 116.7:
        return ("sita_blessing_hanuman" if idx % 2 == 0 else "ashok_vatika_sita", "temple", "Mata Sita grants Ajar & Amar boon", False, False)
    if t < 120.7:
        return ("mystery_eye_cosmic", "dark", "Curiosity break: The real mystery remains...", False, False)
    if t < 131.8:
        return ("rama_hanuman_finale" if idx % 2 == 0 else "mystery_hanuman", "temple", "Rama departs; Hanuman chooses to remain on earth", False, False)
    if t < 136.6:
        return ("mystery_eye_cosmic" if idx % 2 == 0 else "mystery_mountains_dawn", "warm", "Known as Chiranjeevi — into the next Yuga", False, False)

    # Chapter 5: भीम और पूँछ (136.6 - 173.1)
    if t < 144.0:
        return ("mystery_mountains_dawn" if idx % 2 == 0 else "bhima_meets_tail", "forest", "Mahabharata era: Bhima seeks divine flower", False, False)
    if t < 154.5:
        return ("bhima_meets_tail", "forest", "Elder monkey's tail blocks Bhima's path", False, False)
    if t < 159.2:
        return ("bhima_straining_tail", "warm", "Bhima strains with all might; tail unmoved!", False, False)
    if t < 165.0:
        return ("hanuman_vishwaroop", "dawn", "Bhima realizes it is Lord Hanuman!", False, False)
    if t < 173.1:
        seq = ["mystery_hanuman", "indra_vajra_storm", "hanuman_vishwaroop"]
        return (seq[idx % len(seq)], "warm", "Kurukshetra chariot flag; story continues", idx % 2 == 1, False)

    # Chapter 6: प्रमाण और संदेश (173.1 - 238.296)
    if t < 179.0:
        return ("temple_bell_proof" if idx % 2 == 0 else "rama_hanuman_finale", "temple", "Tradition says Tulsidas received darshan", False, False)
    if t < 188.5:
        return ("mystery_mountains_dawn" if idx % 2 == 0 else "mystery_hanuman", "dawn", "Gandhamadan meditation & Ramkatha presence", idx % 2 == 1, False)
    if t < 197.0:
        return ("footprint_scroll_proof" if idx % 2 == 0 else "mystery_eye_cosmic", "storm", "Is there scientific proof?", False, False)
    if t < 208.8:
        return ("footprint_scroll_proof" if idx % 2 == 0 else "temple_bell_proof", "warm", "Faith vs laboratory; viral photos", False, False)
    if t < 219.5:
        return ("mystery_hanuman" if idx % 2 == 0 else "mystery_mountains_dawn", "dawn", "Where are Hanuman's virtues within us?", False, False)
    if t < 229.0:
        seq = ["sita_blessing_hanuman", "hanuman_ocean_fly_wide", "rama_hanuman_finale", "temple_bell_proof"]
        return (seq[idx % len(seq)], "temple", "Courage, selfless help, humble strength", False, False)
    return ("temple_bell_proof" if idx % 2 == 0 else "rama_hanuman_finale", "temple", "Jai Shri Ram! Jai Hanuman! (Ending)", False, False)


def main():
    # Generate 2-second shots across exact duration
    shots = []
    t = 0.0
    idx = 0
    while t < DURATION - 0.1:
        end = min(DURATION, t + 2.0)
        # Merge trailing tiny sliver (< 0.8s) into previous shot
        if DURATION - end < 0.8:
            end = DURATION
        mid = (t + end) / 2.0
        ch = chapter_at(mid)
        scene, mood, desc, flipX, lightning = pick_scene(mid, idx)
        cam = CAMERA_CYCLE[idx % len(CAMERA_CYCLE)]
        shots.append({
            "id": idx + 1,
            "start": round(t, 3),
            "end": round(end, 3),
            "chapter": ch,
            "scene": scene,
            "camera": cam,
            "mood": mood,
            "flipX": flipX,
            "lightning": lightning,
            "bellRing": 1.0 if scene in ("temple_bell_proof", "rama_hanuman_finale") else 0.0,
            "desc": desc,
        })
        t = end
        idx += 1

    subtitles = [{"start": s, "end": e, "text": txt} for (s, e, txt) in SUBTITLES]

    out = {
        "durationSec": DURATION,
        "fps": FPS,
        "totalFrames": TOTAL_FRAMES,
        "chapters": CHAPTERS,
        "curiosityBreak": CURIOSITY_BREAK,
        "shots": shots,
        "subtitles": subtitles,
    }

    tl_path = os.path.join(ROOT, "video/src/data/timeline.json")
    os.makedirs(os.path.dirname(tl_path), exist_ok=True)
    with open(tl_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)

    # Also write a clean human-readable shot list markdown file
    sl_path = os.path.join(ROOT, "output/shot_list.md")
    os.makedirs(os.path.dirname(sl_path), exist_ok=True)
    with open(sl_path, "w", encoding="utf-8") as f:
        f.write("# Shot List — Hanuman Shadow-Puppet Mythology Video\n\n")
        f.write(f"- **Duration**: `{DURATION:.3f}s` ({TOTAL_FRAMES} frames @ {FPS} fps, 1920x1080 H.264)\n")
        f.write(f"- **Total shots**: `{len(shots)}` (~2.0s each, every shot animated)\n")
        f.write(f"- **Curiosity Break**: `{CURIOSITY_BREAK['start']:.2f}s – {CURIOSITY_BREAK['end']:.2f}s` (`पर असली रहस्य अभी बाकी है...`)\n\n")
        f.write("## Chapters\n\n")
        for ch in CHAPTERS:
            f.write(f"- **अध्याय {ch['number']}: {ch['title']}** (`{ch['start']:.1f}s – {ch['end']:.1f}s`)\n")
        f.write("\n## Shots\n\n")
        f.write("| # | Start | End | Ch | Scene | Camera | Mood | Note |\n")
        f.write("|---|-------|-----|----|-------|--------|------|------|\n")
        for s in shots:
            f.write(f"| {s['id']} | {s['start']:.2f}s | {s['end']:.2f}s | {s['chapter']} | `{s['scene']}` | `{s['camera']}` | `{s['mood']}` | {s['desc']} |\n")

    print(f"Generated {len(shots)} shots, {len(subtitles)} subtitle cues, {len(CHAPTERS)} chapters.")
    print(f"Saved: {tl_path}")
    print(f"Saved: {sl_path}")


if __name__ == "__main__":
    main()
