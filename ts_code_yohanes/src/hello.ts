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
// Yohanes Fetra Situmorang
// Tampilan peminjaman
// Fungsi untuk mencetak satu transaksi peminjaman secara lengkap
function cetakPeminjaman(data: Peminjaman): void {
    console.log("--------------------------------");
    console.log(ID Transaksi  : ${data.id});
    console.log(Anggota       : ${data.idAnggota} - ${namaAnggotaDari(data.idAnggota)});
    console.log(Buku          : ${data.idBuku} - ${judulBukuDari(data.idBuku)});
    console.log(Tanggal Pinjam: ${formatTanggal(data.tanggalPinjam)});
    console.log(Jatuh Tempo   : ${formatTanggal(data.tanggalJatuhTempo)});
    console.log(Perpanjangan  : ${data.jumlahPerpanjangan}x);
   // Menampilkan informasi sesuai status pengembalian
    if (data.status && data.tanggalKembali !== null) {
        console.log(Tanggal Kembali: ${formatTanggal(data.tanggalKembali)});
        console.log(Denda         : Rp${data.denda.toLocaleString("id-ID")});
        console.log("Status        : Dikembalikan");
    } else {
        const terlambat: number = hitungHariTerlambat(data.tanggalJatuhTempo, new Date());
        console.log(Status        : Dipinjam (${formatKeterlambatan(terlambat)}));
    }
}// Fungsi untuk menampilkan daftar peminjaman dalam bentuk daftar rapi
function tampilTabelPeminjaman(data: Peminjaman[], judul: string, pesanKosong: string): void {
    console.log(\n========== ${judul} ==========);

    // Menangani data kosong
    if (data.length === 0) {
        console.log(pesanKosong);
    } else {
        // Menampilkan setiap transaksi menggunakan forEach
        data.forEach(item => cetakPeminjaman(item));
        console.log(\nTotal: ${data.length} transaksi);
    }
}