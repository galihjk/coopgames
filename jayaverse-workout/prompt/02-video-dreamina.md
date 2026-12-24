# Prompt video latar (Dreamina)

## Syarat teknis (penting untuk kode game)
Rintangan dan item akan **digambar oleh game di atas video**, muncul dari titik hilang lalu membesar.
Karena itu setiap video harus:
1. **Maju lurus dengan kecepatan tetap**, tanpa belok, tanpa naik-turun, dan tanpa guncangan kamera.
2. **Titik hilang tepat di tengah layar**, dengan jalan atau lorong yang mengarah ke tengah.
3. **Jalur di tengah kosong**: tanpa orang, tanpa hewan, dan tanpa benda di jalan. Hiasan hanya di kiri-kanan.
4. **Tanpa teks, logo, atau watermark.**
5. **16:9 mendatar, 720p** cukup. Durasi 5 atau 10 detik.

## Cara membuat (disarankan)
1. Buat dulu **gambar bingkai awal** di ChatGPT/Gemini memakai "Prompt gambar" di bawah (16:9). Pilih
   gambar yang jalannya paling lurus dan titik hilangnya di tengah.
2. Di Dreamina pilih **Image to Video**, unggah gambar itu, lalu pakai "Prompt gerak".
3. Untuk tiap zona buat **2–3 klip** (boleh dari gambar awal yang sama). Game akan memudarkan sambungan
   (*crossfade*) dan bergantian memutar klip, jadi loop yang tidak sempurna tetap boleh.
   Kalau Dreamina menawarkan **First & Last Frame**, coba unggah gambar yang sama di keduanya. Hasilnya
   kadang loop mulus, kadang kamera mundur. Kalau kamera mundur, buang hasilnya.
4. Unduh dalam **720p**, simpan dengan nama `zona1-pantai-a.mp4`, `zona1-pantai-b.mp4`, dst., lalu kirim ke
   Claude. Claude **tidak bisa menonton video**, jadi sertakan 2–3 screenshot dari tiap klip (awal, tengah,
   akhir). Komputer ini belum punya ffmpeg. Kalau file terlalu besar (>4 MB per klip), pasang ffmpeg
   (`winget install ffmpeg`) supaya Claude bisa mengecilkannya.

## Gaya bersama (sudah termasuk di setiap prompt)
Gaya 3D kartun seperti ilustrasi novel: warna cerah dan lembut, cahaya hangat, motif tenun Nusa Tenggara
pada bangunan/hiasan, dengan nuansa jingga, toska, dan ungu.

---

## 0. Lobi Pelangi (pembuka)
**Prompt gambar:**
```
3D cartoon style, wide 16:9 first-person view at child eye height, standing on a straight glowing
path across a small floating island in the sky, giant wooden bookshelves with huge storybooks on both
sides, one big book at the far end glowing brightest exactly in the center, soft rainbow light, fluffy
clouds below, warm pastel orange, teal and purple colors, Nusa Tenggara woven patterns on the
shelves, clean empty path, no people, no text
```
**Prompt gerak:**
```
Smooth first-person dolly forward along the straight path at a slow constant walking speed, camera
perfectly level and stable, no turning, no shake, vanishing point stays in the center, bookshelves
slide past on both sides, gentle floating dust sparkles
```

## 1. Pantai Pasir Bernyanyi (fajar)
**Prompt gambar:**
```
3D cartoon style, wide 16:9 first-person view at child eye height, walking along a straight path of
smooth golden sand on a tropical beach at sunrise, calm turquoise sea on the left, coconut palm
trees on the right, sparkling musical note shimmer on the sand, big orange sun rising at the
horizon in the exact center, soft pink and orange sky, clean empty path in the middle, no people,
no animals, no text
```
**Prompt gerak:**
```
Smooth first-person dolly forward along the beach at a constant jogging speed, camera perfectly level
and stable, no turning, no bobbing, vanishing point stays in the center, palm trees and small waves
pass by on the sides, sand glitters softly
```

## 2. Kota Karang Cahaya (bawah laut, pagi)
**Prompt gambar:**
```
3D cartoon style, wide 16:9 first-person underwater view, swimming forward through a straight
open corridor in a glowing coral city, colorful bioluminescent coral towers and shell-shaped houses
on both sides, sunbeams from the surface above, tiny bubbles, clear blue-teal water, the corridor
leads to a bright light in the exact center, clean empty corridor, no people, no fish in the center,
no text
```
**Prompt gerak:**
```
Smooth first-person glide forward through the underwater corridor at a constant gentle speed, camera
level and stable, no turning, vanishing point stays in the center, coral towers drift past on both
sides, light rays shimmer, bubbles rise slowly
```

## 3. Hutan Bakau Berjalan (siang)
**Prompt gambar:**
```
3D cartoon style, wide 16:9 first-person view at child eye height, walking along a straight wooden
boardwalk through a cheerful mangrove forest at midday, mangrove trees with big curvy roots like
legs on both sides, shallow shining water under the boardwalk, dappled sunlight, the boardwalk leads
straight to the exact center, clean empty boardwalk, no people, no animals, no text
```
**Prompt gerak:**
```
Smooth first-person dolly forward along the boardwalk at a constant jogging speed, camera perfectly
level and stable, no turning, no shake, vanishing point stays in the center, mangrove roots on the
sides sway slightly as if alive, water sparkles
```

## 4. Langit Kepulauan (sore)
**Prompt gambar:**
```
3D cartoon style, wide 16:9 first-person view flying forward high in the sky in the afternoon, a
straight corridor of fluffy white clouds on both sides, small green tropical islands far below on
the blue sea, a bright gap of clear sky in the exact center, warm afternoon light, no people, no
birds in the center, no text
```
**Prompt gerak:**
```
Smooth first-person flight forward at a constant speed, camera level and stable, no turning, no
rolling, vanishing point stays in the center, clouds stream past on both sides, gentle wind streaks
```

## 5. Savana Komodo (cahaya keemasan)
**Prompt gambar:**
```
3D cartoon style, wide 16:9 first-person view at child eye height, running along a straight dirt
trail through a golden savanna grassland in late afternoon golden hour, tall golden grass and a few
lontar palm trees on both sides, rolling hills, a red volcano far away in the exact center at the
end of the trail, warm golden light, clean empty trail, no people, no animals on the trail, no text
```
**Prompt gerak:**
```
Smooth first-person dolly forward along the trail at a constant running speed, camera perfectly level
and stable, no turning, no bobbing, vanishing point stays in the center, golden grass sways and passes
by on the sides, the volcano stays centered in the distance
```

## 6. Gunung Api Merah (senja)
**Prompt gambar (lereng):**
```
3D cartoon style, wide 16:9 first-person view at child eye height, walking up a straight path of red
volcanic rock toward the summit at sunset, steam vents on both sides, glowing orange lava streams far
on the sides, a turquoise crater lake glimpse at the top in the exact center, dramatic orange and
purple sunset sky, child-friendly not scary, clean empty path, no people, no text
```
**Prompt gerak (lereng):**
```
Smooth first-person dolly forward up the straight path at a constant walking speed, camera level and
stable, no turning, no shake, vanishing point stays in the center, soft steam drifts by on the sides
```
**Prompt gambar (danau kawah):**
```
3D cartoon style, wide 16:9 first-person view sitting low on a pumice stone raft floating on a
steaming turquoise crater lake at sunset, crater walls on both sides, a big nest on a rocky peak far
away in the exact center glowing warm gold, orange-purple sky, child-friendly, no people, no text
```
**Prompt gerak (danau kawah):**
```
Smooth first-person glide forward across the lake at a constant slow speed, camera level and stable,
no turning, gentle ripples, vanishing point stays in the center, steam drifts on the water
```

## 7. Pendinginan (matahari terbenam) — video diam/lambat
**Prompt gambar:**
```
3D cartoon style, wide 16:9 view from the rim of a calm volcano crater at sunset, a giant warm orange
sun setting over the sea and small islands, a big golden nest with a glowing golden egg on a rock to
the side, a rainbow light arch gate softly appearing, peaceful, warm, no people, no text
```
**Prompt gerak:**
```
Almost still camera, very slow gentle push in, clouds drift slowly, the sun glows softly, peaceful
```
