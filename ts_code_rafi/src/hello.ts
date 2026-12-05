// ==========================================================
// PENYIMPANAN DATA (FILE JSON)
// ==========================================================
// Muhammad Rafi Dhiyaul Haq
// Fungsi untuk menyimpan data ke dalam file JSON 
function simpanData(): void {
    // Menyusun seluruh data dalam satu objek
     const data: DataTersimpan = {
            buku: daftarBuku,
            anggota: daftarAnggota,
            peminjaman: daftarPeminjaman,
            pengembalian: daftarPengembalian,
    };

    // Menulis file dan menangani kemungkinan error
    try {
       fs.writeFileSync(FILE_DATA, JSON.stringify(data, null, 2), "utf-8");
    } catch (error: unknown) {
       console.log("Peringatan: data gagal disimpan ke file.");
    }
}

// Muhammad Rafi Dhiyaul Haq
// Penyimpanan JSON: muat data
// Fungsi untuk memuat data dari file JSON saat aplikasi mulai
function muatData(): void {
    // Jika file belum ada, aplikasi memakai data awal
    if (!fs.existsSync(FILE_DATA)) {
        console.log("File data belum ada. Memakai data awal.");
        return;
    }

     try {
        // Membaca dan mengubah isi file menjadi objek
        const isi: string = fs.readFileSync(FILE_DATA, "utf-8");
        const data = JSON.parse(isi) as DataTersimpan;

        // Memastikan format file sesuai sebelum data dipakai
        if (!Array.isArray(data.buku) || !Array.isArray(data.anggota) ||
!Array.isArray(data.peminjaman)) {
            throw new Error("Format file data tidak sesuai.");
        }
        // Mengubah teks tanggal pada peminjaman kembali menjadi objek Date
        const peminjamanPulih: Peminjaman[] = data.peminjaman.map(p => ({
          ...p,
          tanggalPeminjaman: new Date(p.tanggalPeminjaman),
          tanggalJatuhTempo: new Date(p.tanggalJatuhTempo),
          tanggalKembali: p.tanggalKembali !== null ? new Date(p.tanggalKembali) : null
        }));

        // Mengganti isi array lama dengan data dari file
        daftarBuku.splice(0, daftarBuku.length, ...data.buku);
        daftarAnggota.splice(0, daftarAnggota.length, ...data.anggota);
        daftarPeminjaman.splice(0, daftarPeminjaman.length, ...peminjamanPulih);
        nomorPeminjaman = data.nomorPeminjaman;

        console.log("Data berhasil dimuat dari file.");
    } catch (error: unknown) {
        console.log("Gagal memuat file data. Memakai data awal.");
    }
}

// Muhammad Rafi Dhiyaul Haq
// Integrasi operator: denda dan keterlambatan
// Fungsi untuk menghitung hari keterlambatan (return number)
function hitungHariTerlambat(jatuhTempo: Date, sekarang: Date): number {
    // Menyalin tanggal agar objek asli tidak berubah
    const tanggalJatuhTempo: Date = new Date(jatuhTempo);
    const tanggalSekarang: Date = new Date(sekarang);

    // Menghilangkan informasi jam agar perhitungan hanya berdasarkan tanggal
    tanggalJatuhTempo.setHours(0, 0, 0, 0);
    tanggalSekarang.setHours(0, 0, 0, 0);

    // Menghitung selisih dalam milidetik
    let selisih: number = tanggalSekarang.getTime() - tanggalJatuhTempo.getTime();

    // Mengubah milidetik menjadi hari menggunakan compound operator /=
    selisih /= MS_PER_HARI;

    // Keterlambatan tidak boleh negatif
    return Math.max(0, Math.round(selisih));
}

// Fungsi untuk menghitung denda = selisih hari x tarif (return number)
function hitungDenda(hariTerlambat: number): number {
     return hariTerlambat * DENDA_PER_HARI;
}

// Fungsi untuk mengubah jumlah hari menjadi teks "minggu dan hari" (return string)
function formatKeterlambatan(hari: number): string {
    // Jika tidak terlambat, kembalikan teks tepat waktu
    if (hari <= 0) {
        return "Tepat waktu";
    }

    // Menghitung minggu penuh (operator /) dan sisa hari (operator modulus %)
    const minggu: number = Math.floor(hari / 7);
    const sisaHari: number = hari % 7;

     return Terlambat ${hari} hari (${minggu} minggu ${sisaHari} hari);
}

// ==========================================================
// FUNGSI BANTU (PENCARIAN, TANGGAL, DAN HITUNGAN)
// ==========================================================

// Muhammad Rafi Dhiyaul Haq
// Search: cari data berdasarkan ID
// Fungsi untuk mencari buku berdasarkan kode (find)
function cariBukuById(id: string): Buku | undefined {
    // Kode dibersihkan dan diubah ke huruf besar agar tidak sensitif huruf
    const idBersih: string = id.trim().toUpperCase();
    return daftarBuku.find(buku => buku.id === idBersih);
}

// Fungsi untuk mencari anggota berdasarkan ID (find)
function cariAnggotaById(id: string): Anggota | undefined {
    const idBersih: string = id.trim().toUpperCase();
    return daftarAnggota.find(anggota => anggota.id === idBersih);
}

// Fungsi untuk mengambil nama anggota dari ID (menangani data yang sudah dihapus)
function namaAnggotaDari(id: string): string {
    const anggota: Anggota | undefined = cariAnggotaById(id);
    return anggota !== undefined ? anggota.nama : "(data anggota sudah dihapus)";
}

// Fungsi untuk mengambil judul buku dari kode (menangani data yang sudah dihapus)
function judulBukuDari(id: string): string {
    const buku: Buku | undefined = cariBukuById(id);
    return buku !== undefined ? buku.judul : "(data buku sudah dihapus)";
}












