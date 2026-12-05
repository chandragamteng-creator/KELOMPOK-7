// Yohanes Fetra Situmorang
// Tampilan buku dan anggota
// Fungsi untuk mencetak satu buku secara lengkap
function cetakBuku(buku: Buku): void {
    console.log("--------------------------------");
    console.log(Kode Buku   : ${buku.id});
    console.log(Judul       : ${buku.judul});
    console.log(Pengarang   : ${buku.pengarang});
    console.log(Tahun Terbit: ${buku.tahunTerbit});
    console.log(Stok        : ${buku.stok});
    console.log(Status      : ${buku.tersedia ? "Tersedia" : "Tidak tersedia"});
}

// Fungsi untuk mencetak satu anggota secara lengkap
function cetakAnggota(anggota: Anggota): void {
    console.log("--------------------------------");
    console.log(ID Anggota  : ${anggota.id});
    console.log(Nama        : ${anggota.nama});
    console.log(Kontak      : ${anggota.kontak});
    console.log(Pinjaman aktif: ${hitungPinjamanAktif(anggota.id)} buku);
}
