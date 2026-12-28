<!DOCTYPE html>
<html lang="id" data-theme="dark">
<head>
  <!-- ============ PENGATURAN DOKUMEN DAN TEMA AWAL ============ -->
  <meta charset="utf-8">
  <title>Mayora – Manufacturing Production Monitoring System</title>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#12090c">
  <script>try{var _t=localStorage.getItem('mayora-theme');if(_t==='light'||_t==='dark')document.documentElement.dataset.theme=_t;}catch(e){}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="<?= base_url('style.css') ?>">
</head>
<body>
  <!-- ============ WADAH APLIKASI DAN NOTIFIKASI ============ -->
  <div id="root"></div>
  <div id="toast" role="status" aria-live="polite"></div>
  <!-- ============ KONFIGURASI API DAN PEMUATAN FRONTEND ============ -->
  <script>window.MAYORA_API = <?= json_encode(rtrim(base_url('api'), '/'), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;</script>
  <script src="<?= base_url('script.js') ?>"></script>
</body>
</html>
