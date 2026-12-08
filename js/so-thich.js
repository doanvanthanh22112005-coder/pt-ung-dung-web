/* =========================================================
   so-thich.js - chỉ dùng cho trang Sở thích
   Lọc danh sách "Mấy thứ mình đã làm" theo loại: Web, App, Tiện ích.
   ---------------------------------------------------------
   Cách hoạt động:
   - Mỗi nút lọc có thuộc tính data-loc (tat-ca, web, app, tien-ich).
   - Mỗi mục trong danh sách có thuộc tính data-loai.
   - Bấm nút nào thì chỉ hiện các mục có data-loai trùng với nút đó.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var cacNut = document.querySelectorAll(".bo-loc button");
  var cacMuc = document.querySelectorAll(".du-an li");
  var dongDem = document.getElementById("dem-ket-qua");

  if (cacNut.length === 0 || cacMuc.length === 0) {
    return;
  }

  function loc(loai, tenLoai) {
    var soHien = 0;

    cacMuc.forEach(function (muc) {
      var hien = loai === "tat-ca" || muc.getAttribute("data-loai") === loai;
      muc.hidden = !hien;   // thuộc tính hidden ẩn mục khỏi trang
      if (hien) {
        soHien = soHien + 1;
      }
    });

    // Đánh dấu nút đang được chọn
    cacNut.forEach(function (nut) {
      var dangChon = nut.getAttribute("data-loc") === loai;
      nut.setAttribute("aria-pressed", dangChon ? "true" : "false");
    });

    // Cập nhật dòng đếm. Vùng này có aria-live nên trình đọc màn hình đọc lại.
    var cau = "Đang hiện " + soHien + " trên " + cacMuc.length + " mục";
    if (loai !== "tat-ca") {
      cau = cau + ", loại " + tenLoai;
    }
    dongDem.textContent = cau + ".";
  }

  cacNut.forEach(function (nut) {
    nut.addEventListener("click", function () {
      loc(nut.getAttribute("data-loc"), nut.textContent.trim());
    });
  });
});
