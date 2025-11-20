<template>
  <footer class="footer-custom mt-5">
    <div class="container py-5 text-light">
      <div class="row">
        
        <div class="col-lg-4 col-md-12 mb-4 mb-lg-0">
          <h5 class="text-uppercase fw-bold text-danger mb-3">Cinema Hub</h5>
          <ul class="list-unstyled">
            <li><a  class="text-white text-decoration-none small ">Trụ sở chính: Trọ đường Trương Vĩnh Nguyên</a></li>
            <li><a  class="text-white text-decoration-none small ">Hotline: 1900 6017</a></li>
            <li><a  class="text-white text-decoration-none small ">Email: contact@fpoly.vn</a></li>
          </ul>
        </div>

        <div class="col-lg-4 col-md-6 mb-4 mb-lg-0">
          <h5 class="text-uppercase fw-bold mb-3">Liên kết nhanh</h5>
          <ul class="list-unstyled">
            <li><a href="/schedule" class="text-white text-decoration-none small footer-link">Lịch chiếu hôm nay</a></li>
            <li><a href="/promotions" class="text-white text-decoration-none small footer-link">Khuyến mãi mới</a></li>
            <li><a href="/about" class="text-white text-decoration-none small footer-link">Về chúng tôi</a></li>
            <li><a href="/policy" class="text-white text-decoration-none small footer-link">Chính sách bảo mật</a></li>
          </ul>
        </div>

        <div class="col-lg-4 col-md-6">
          <h5 class="text-uppercase fw-bold mb-3">Kết nối</h5>
          <div class="d-flex gap-3 social-icons mb-3">
            <a href="#" class="text-white"><i class="bi bi-facebook fs-4"></i></a>
            <a href="#" class="text-white"><i class="bi bi-instagram fs-4"></i></a>
            <a href="#" class="text-white"><i class="bi bi-youtube fs-4"></i></a>
          </div>
          <p class="small text-muted mt-4">
            Ứng dụng di động:
          </p>
          <div class="d-flex gap-2">
            <img src="https://via.placeholder.com/100x30?text=App+Store" alt="App Store" class="img-fluid rounded">
            <img src="https://via.placeholder.com/100x30?text=Google+Play" alt="Google Play" class="img-fluid rounded">
          </div>
        </div>

      </div>
    </div>
    
    <div class="copyright-bar text-center py-3">
      <p class="mb-0 small text-muted">
        <i class="bi bi-c-circle me-1"></i> Trọ đường Trương Vĩnh Nguyên
      </p>
    </div>
  </footer>
</template>

<script setup>
</script>

<style scoped>
.footer-custom {
  background-color: #1a1a1a; 
  box-shadow: 0 -5px 15px rgba(0, 0, 0, 0.5); 
  width: 100%;
}

.footer-link {
  transition: color 0.3s;
  padding: 3px 0;
  display: inline-block;
  color: #b3b3b3 !important;
}

.footer-link:hover {
  color: #ffc107 !important; 
}

.copyright-bar {
  background-color: #0d0d0d; 
  border-top: 1px solid #2d2d2d;
}

.list-unstyled li {
    margin-bottom: 0.5rem;
}

.social-icons a {
    transition: color 0.3s;
    color: #b3b3b3 !important;
}

.social-icons a:hover {
    color: #dc3545 !important; 
}
</style>