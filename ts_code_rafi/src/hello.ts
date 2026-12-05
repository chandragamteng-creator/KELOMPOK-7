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