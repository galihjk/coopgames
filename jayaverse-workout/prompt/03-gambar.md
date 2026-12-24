# Prompt gambar dan sprite (ChatGPT / Gemini)

## Aturan umum
- **Tanpa gambar mata (keputusan pemilik).** Tidak ada tokoh, hewan, atau benda yang digambar bermata.
  Caranya berbeda untuk tiap jenis gambar:
  - **Kak Anti**: matanya tertutup penuh oleh visor.
  - **Bubu**: bola cahaya polos tanpa wajah. Perasaannya ditunjukkan lewat warna, pendar, percikan, dan
    bentuk (memantul, gepeng, berputar).
  - **Hewan** digambar **dari belakang**, misalnya sedang berlari atau terbang menjauh. Ini cocok dengan
    permainannya, karena pemain memang mengejar mereka.
  - **Ratu Naga**: matanya tertutup tirai emas dari mahkotanya.
  - **Benda** (awan, pohon, ubur-ubur) tidak diberi wajah.

  Generator gambar kadang tetap menggambar mata walaupun sudah dilarang. Kalau itu terjadi, ulangi
  pembuatannya, atau kirim ke Claude untuk ditandai sel mana yang perlu diganti.
- **Grid 4×4 = 16 sel sama besar**, gambar persegi (1024×1024 atau lebih). Setiap sosok **utuh di dalam
  selnya** dan tidak menyentuh garis sel. Beri jarak kosong di sekelilingnya.
- **Latar transparan:**
  - **ChatGPT**: minta "transparent background" dan unduh sebagai PNG.
  - **Gemini** biasanya tidak bisa transparan. Hasilnya sering berupa pola papan catur palsu. Jadi minta
    latar **hijau polos #00FF00**, lalu Claude menghapusnya. Untuk sosok yang berwarna hijau (komodo,
    karang, bakau), minta latar **magenta polos #FF00FF**.
- **Konsistensi tokoh:** setiap kali membuat gambar Kak Anti, lampirkan `kak-anti-01-penyelam.png` dari
  folder ilustrasi novel. Untuk Bubu, lampirkan hasil lembar Bubu pertama.
- Tanpa teks, tanpa angka, tanpa garis grid yang terlihat.
- Simpan dengan nama lembar (mis. `lembar-A-kak-anti.png`) lalu kirim ke Claude. Claude akan membuat alat
  pemotong yang mendeteksi tiap sosok, jadi sel yang sedikit bergeser masih aman.

Kalimat gaya yang dipakai di semua prompt (sudah termasuk di bawah):
`3D cartoon style like a children's animated movie, bright soft colors, warm lighting. No eyes drawn anywhere.`

---

## Lembar A — Kak Anti memperagakan gerakan (16 pose)
```
A 4x4 grid sprite sheet of 16 equal cells, transparent background, no grid lines, no text.
Same character in every cell: Kak Anti, a cheerful 24-year-old Indonesian woman, purple hijab, white
lab coat with pens in the pocket, a large white visor with purple-blue glass that FULLY covers her
eyes (eyes never visible), a small microphone near her cheek, rosy cheeks, big smile, purple
sneakers. 3D cartoon style like a children's animated movie, big head small body proportions, bright
soft colors, warm lighting. Expression shown only by her smile and body pose. Full body, facing the
viewer, each figure fully inside its cell with empty margin.
Row 1: waving hello; talking happily with one hand open; thumbs up; laughing with hand on belly.
Row 2: stretching both arms high above head yawning; small frog jump with knees bent; squatting low;
jumping high with both arms up.
Row 3: stepping to her left side; stepping to her right side; marching in place with one knee high;
running in place fast.
Row 4: flapping both arms like wings; swimming breaststroke arms; climbing motion one arm up; both
arms raised high holding an imaginary glowing bridge with orange light.
```
Lembar tambahan nanti (setelah lembar A cocok): **A2 Kak Anti baju selam** (pakai gambar acuan
penyelam, visor tetap menutup mata) dan **A3 potret dada ke atas** (16 ekspresi lewat senyum, mulut, dan
gerak tangan, untuk pojok layar saat bicara).

## Lembar B — Bubu (16 keadaan)
```
A 4x4 grid sprite sheet of 16 equal cells, transparent background, no grid lines, no text.
Same character in every cell: Bubu, a small glowing orb of pure light the size of an orange, smooth
and perfectly round, NO face, NO eyes, NO mouth. Its mood is shown only by color, glow strength,
sparkles and squash-and-stretch shape. 3D cartoon style like a children's animated movie, soft glow
aura.
Row 1: warm yellow, calm glow; yellow, bouncing up (stretched tall); yellow, spinning with a sparkle
trail; yellow, puffed up proudly (slightly bigger, strong glow).
Row 2: soft blue, dim and droopy (slightly flattened); blue, flickering faintly; bright red, shaking
with motion lines; red, flashing with small spark bursts.
Row 3: white, a small beam of light pointing to the side as if explaining; white, jolted with a ring
of light (surprised); orange, glowing with tiny stars around (amazed); orange, very bright burst.
Row 4: yellow, a small sparkle burst on one side like a "ting" chime; yellow, tilting forward as if
bowing politely; pale purple, very dim with a tiny "z" sparkle shape (sleepy, no letters); rainbow
glow with confetti sparkles (celebrating).
```

## Lembar C — Pantai dan laut (rintangan dan item)
```
A 4x4 grid sprite sheet of 16 equal cells, transparent background, no grid lines, no text.
3D cartoon style like a children's animated movie, bright soft colors, warm lighting. No eyes or faces
on anything. Each object centered, fully inside its cell with empty margin.
Row 1: a rolling brown coconut (4 rotation frames: 0, 90, 180, 270 degrees), front view.
Row 2: a giant cute coconut crab seen FROM BEHIND, running away while carrying a glowing golden egg
above its back, 4 walking frames (eyes and face not visible).
Row 3: a pink seashell; a starfish (no face); a small wave splash; a sparkly musical note made of sand.
Row 4: a soap-like bubble with a plastic bottle inside; a bubble with a plastic bag inside; a
translucent pink jellyfish with no face; a popping bubble burst effect.
```

## Lembar D — Bakau dan langit
```
A 4x4 grid sprite sheet of 16 equal cells, transparent background (or solid magenta #FF00FF if
transparency is not possible), no grid lines, no text.
3D cartoon style like a children's animated movie, bright soft colors. No eyes on anything. Each
object centered, fully inside its cell with empty margin.
Row 1: a curvy mangrove root arch sticking up from water (low obstacle); a wide low-hanging mangrove
branch (overhead obstacle); a lively mangrove tree with root legs and leafy branches waving like
arms, no face, 2 frames (leaning left, leaning right) as if gossiping.
Row 2: a white sea eagle seen FROM BEHIND flying away, holding a glowing golden egg in its talons,
4 wing flap frames (head facing away, no eyes visible).
Row 3: a dark grey storm cloud with a grumpy puffy shape and no face; the same cloud puffing apart
into small white clouds; a yellow cartoon lightning bolt; a giant colorful kite with Nusa Tenggara
woven pattern.
Row 4: a yellow-crested cockatoo seen FROM BEHIND flying ahead, 4 wing flap frames (no eyes visible).
```

## Lembar E — Savana dan gunung
```
A 4x4 grid sprite sheet of 16 equal cells, solid magenta #FF00FF background, no grid lines, no text.
3D cartoon style like a children's animated movie, bright soft colors. No eyes on anything. Each
object centered, fully inside its cell with empty margin.
Row 1: a friendly winged komodo dragon seen FROM BEHIND running away, tail swinging, 4 frames (head
facing away, no eyes visible).
Row 2: a woven basket with a cute baby komodo seen from behind peeking in, tiny wings (no eyes
visible); a golden dry grass bush (low obstacle); a red tropical fruit; a ripe mango.
Row 3: a pumice stone raft; a wooden paddle; a red volcanic rock (obstacle); a puff of white steam.
Row 4: the Telur Fajar, a golden egg glowing warm, 4 frames from dim to very bright.
```

## Gambar tunggal (bukan grid)
**Ratu Naga Komodo** (latar magenta #FF00FF, satu gambar besar):
```
3D cartoon style like a children's animated movie, a majestic but gentle giant winged komodo dragon
queen, dark green scales with Nusa Tenggara woven textile patterns, large wings spread, a crown of
glowing volcanic stones with a curtain of golden beads hanging down that FULLY covers her eyes (eyes
never visible), gentle smile, head lowered lovingly toward a golden glowing egg, full body, front
three-quarter view, solid magenta #FF00FF background, no text
```

**Ikon Gelang Jaya dan HUD** (grid 4×4, transparan):
```
A 4x4 grid of 16 flat-shaded game UI icons, transparent background, no text, consistent soft 3D
cartoon style, bright colors, no faces or eyes on any icon.
Row 1: a gold star (full); the same star empty outline; a footprint; a small heart with a pulse line.
Row 2: a glowing orange sun; the sun half set; a water glass; a pause symbol in a circle.
Row 3: arrow left; arrow right; arrow up with a jumping faceless stick figure; arrow down with a
squatting faceless stick figure.
Row 4: a hand touching; a throwing hand; two hands raised together with orange glow; a small rainbow
arch gate.
```
