// Chandra Solahudin Adhari
import * as readline from "readline"; //Digunakan untuk mengimpor module readline dari Node.js.

// Mengimpor stdin dan stdout untuk mengakses terminal
import { stdin as input, stdout as output } from "node:process";

import * as fs from "node:fs"; // Mengimpor fs untuk membaca dan menulis file JSON

const rl = readline.createInterface({ input, output }); // Membuat koneksi input dan output terminal

function tanya(pesan: string): Promise<string> {
    return new Promise<string>(selesai => {
        // Menampilkan pertanyaan lalu mengirim jawaban pengguna lewat callback
        rl.question(pesan, jawaban => selesai(jawaban));
    });
}