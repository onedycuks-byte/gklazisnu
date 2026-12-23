## Pengiriman notifikasi Android LAZISNU

Notifikasi dikirim ke topik Firebase Cloud Messaging `lazisnu-all`, sesuai dengan topik yang digunakan aplikasi Android.

### Secret yang diperlukan

Tambahkan GitHub Actions repository secret:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: isi lengkap JSON **Firebase service-account key** dari project Firebase `lazisnu-14287`.

Jangan gunakan `google-services.json` untuk secret ini. File tersebut adalah konfigurasi aplikasi Android, bukan kredensial server. Jangan pernah commit service-account JSON ke repositori.

### Pengingat koin bulanan

Workflow berjalan otomatis pada tanggal 25–30 setiap bulan pukul 08.00 WIB. Semua perangkat yang sudah memasang APK, mengizinkan notifikasi, dan berlangganan topik `lazisnu-all` akan menerima pengingat.

### Siaran manual

Buka tab **Actions → LAZISNU Push Notifications → Run workflow**. Isi judul, isi pesan, dan rute aplikasi. Ini mengirim pesan ke semua pelanggan topik, jadi pastikan isi pesan sudah benar sebelum menjalankan.

### Batasan

Workflow ini menyediakan pengirim FCM dan pengingat bulanan. Notifikasi otomatis untuk berita baru, perubahan saldo, laporan masuk, dan balasan diskusi belum dihubungkan ke event database Lovable Cloud. Integrasi event tersebut perlu dibuat di backend Lovable Cloud dengan kredensial server yang disimpan sebagai secret, bukan di aplikasi Android.
