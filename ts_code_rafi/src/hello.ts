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



