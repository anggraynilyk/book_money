<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
  $jenis = $_POST['jenis'];
  $kategori = $_POST['kategori'];
  $metode = $_POST['metode'];
  $nominal = $_POST['nominal'];
  $tanggal = $_POST['tanggal'];
  $catatan = $_POST['catatan'];

  // Simpan ke file atau database
  $data = "$tanggal | $jenis | $kategori | $nominal | $metode | $catatan\n";
  file_put_contents("data_transaksi.txt", $data, FILE_APPEND);

  echo "✅ Data berhasil disimpan!";
}
?>
