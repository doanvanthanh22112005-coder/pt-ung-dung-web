/* =========================================================
   lien-he.js - chỉ dùng cho trang Liên hệ
   Cuốn lưu bút: kiểm tra dữ liệu người xem nhập, lưu lời nhắn vào
   localStorage và vẽ danh sách lời nhắn ra trang.
   Tệp này dùng đối tượng KhoLuu khai báo trong main.js.
   ---------------------------------------------------------
   1. Kiểm tra dữ liệu
   2. Vẽ danh sách lời nhắn
   3. Xử lý khi bấm "Viết vào lưu bút"
   4. Xóa lời nhắn
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var KHOA_LUU = "luu-but";
  var IT_NHAT = 10;      // số ký tự ít nhất của lời nhắn
  var NHIEU_NHAT = 300;  // số ký tự nhiều nhất

  var bieuMau = document.getElementById("bieu-mau-luu-but");
  if (!bieuMau) {
    return;
  }

  var oTen = document.getElementById("ten");
  var oVaiTro = document.getElementById("vai-tro");
  var oLoiNhan = document.getElementById("loi-nhan");
  var oDemChu = document.getElementById("dem-chu");
  var oTrangThai = document.getElementById("trang-thai");
  var danhSachThe = document.getElementById("danh-sach-luu-but");
  var oTrong = document.getElementById("luu-but-trong");
  var nutXoaHet = document.getElementById("xoa-het");

  // Danh sách lời nhắn, mỗi phần tử có dạng { ten, vaiTro, loiNhan, ngay }
  var danhSach = KhoLuu.doc(KHOA_LUU, []);
  if (!Array.isArray(danhSach)) {
    danhSach = [];
  }


  /* ---------- 1. KIỂM TRA DỮ LIỆU ---------- */

  function baoLoi(o, cau) {
    var theLoi = document.getElementById("loi-" + o.id);
    theLoi.textContent = cau;
    theLoi.hidden = false;
    o.setAttribute("aria-invalid", "true");
  }

  function xoaLoi(o) {
    var theLoi = document.getElementById("loi-" + o.id);
    theLoi.textContent = "";
    theLoi.hidden = true;
    o.removeAttribute("aria-invalid");
  }

  /* Trả về ô đầu tiên có lỗi, hoặc null nếu mọi ô đều hợp lệ */
  function kiemTra() {
    var oLoiDauTien = null;
    var ten = oTen.value.trim();
    var loiNhan = oLoiNhan.value.trim();

    if (ten.length < 2) {
      baoLoi(oTen, "Bạn điền tên giúp mình, ít nhất 2 ký tự.");
      oLoiDauTien = oTen;
    } else {
      xoaLoi(oTen);
    }

    if (loiNhan.length < IT_NHAT) {
      baoLoi(oLoiNhan, "Lời nhắn cần ít nhất " + IT_NHAT +
        " ký tự, hiện mới có " + loiNhan.length + ".");
      oLoiDauTien = oLoiDauTien || oLoiNhan;
    } else if (loiNhan.length > NHIEU_NHAT) {
      baoLoi(oLoiNhan, "Lời nhắn dài quá " + NHIEU_NHAT +
        " ký tự, bạn rút gọn lại nhé.");
      oLoiDauTien = oLoiDauTien || oLoiNhan;
    } else {
      xoaLoi(oLoiNhan);
    }

    return oLoiDauTien;
  }

  /* Đếm ký tự ngay khi gõ */
  function capNhatDemChu() {
    oDemChu.textContent = oLoiNhan.value.length + " / " + NHIEU_NHAT + " ký tự";
  }

  oLoiNhan.addEventListener("input", function () {
    capNhatDemChu();
    var dangBaoLoi = oLoiNhan.hasAttribute("aria-invalid");
    if (dangBaoLoi && oLoiNhan.value.trim().length >= IT_NHAT) {
      xoaLoi(oLoiNhan);
    }
  });

  oTen.addEventListener("input", function () {
    if (oTen.hasAttribute("aria-invalid") && oTen.value.trim().length >= 2) {
      xoaLoi(oTen);
    }
  });


  /* ---------- 2. VẼ DANH SÁCH LỜI NHẮN ---------- */

  function vietNgay(chuoiNgay) {
    var ngay = new Date(chuoiNgay);
    if (isNaN(ngay.getTime())) {
      return "";
    }
    return ngay.getDate() + "/" + (ngay.getMonth() + 1) + "/" + ngay.getFullYear();
  }

  function veDanhSach() {
    danhSachThe.innerHTML = "";

    // Lời nhắn mới nhất nằm trên cùng
    for (var i = danhSach.length - 1; i >= 0; i--) {
      danhSachThe.appendChild(taoTheLoiNhan(danhSach[i], i));
    }

    var coLoiNhan = danhSach.length > 0;
    oTrong.hidden = coLoiNhan;
    nutXoaHet.hidden = !coLoiNhan;
  }

  /* Tạo thẻ <li> cho một lời nhắn.
     Dùng textContent thay cho innerHTML để nội dung người xem gõ vào
     luôn được hiểu là chữ thường, không chạy được như mã HTML. */
  function taoTheLoiNhan(muc, viTri) {
    var li = document.createElement("li");
    li.className = "loi-nhan";

    var chu = document.createElement("p");
    chu.className = "loi-nhan__chu";
    chu.textContent = muc.loiNhan;

    var ky = document.createElement("div");
    ky.className = "loi-nhan__ky";

    var nguoiViet = document.createElement("span");
    var ten = document.createElement("b");
    ten.textContent = muc.ten;
    nguoiViet.appendChild(ten);
    nguoiViet.appendChild(document.createTextNode(
      " (" + muc.vaiTro + "), " + vietNgay(muc.ngay)
    ));

    var nutXoa = document.createElement("button");
    nutXoa.type = "button";
    nutXoa.className = "nut-xoa";
    nutXoa.textContent = "Xóa";
    nutXoa.setAttribute("aria-label", "Xóa lời nhắn của " + muc.ten);
    nutXoa.addEventListener("click", function () {
      danhSach.splice(viTri, 1);
      KhoLuu.ghi(KHOA_LUU, danhSach);
      veDanhSach();
      oTrangThai.textContent = "Đã xóa một lời nhắn.";
    });

    ky.appendChild(nguoiViet);
    ky.appendChild(nutXoa);
    li.appendChild(chu);
    li.appendChild(ky);
    return li;
  }


  /* ---------- 3. BẤM "VIẾT VÀO LƯU BÚT" ---------- */

  bieuMau.addEventListener("submit", function (suKien) {
    suKien.preventDefault();   // không tải lại trang
    oTrangThai.textContent = "";

    var oLoi = kiemTra();
    if (oLoi) {
      oLoi.focus();
      return;
    }

    danhSach.push({
      ten: oTen.value.trim(),
      vaiTro: oVaiTro.value,
      loiNhan: oLoiNhan.value.trim(),
      ngay: new Date().toISOString()
    });

    var daLuu = KhoLuu.ghi(KHOA_LUU, danhSach);
    veDanhSach();

    bieuMau.reset();
    capNhatDemChu();

    if (daLuu) {
      oTrangThai.textContent = "Đã viết vào lưu bút.";
    } else {
      oTrangThai.textContent = "Đã viết vào lưu bút, nhưng trình duyệt " +
        "không cho lưu nên lời nhắn sẽ mất khi tải lại trang.";
    }
  });


  /* ---------- 4. XÓA HẾT ----------
     Bấm lần đầu: nút đổi chữ để hỏi lại. Bấm lần hai trong 4 giây mới xóa. */

  var dangChoXacNhan = false;
  var henGio = null;

  nutXoaHet.addEventListener("click", function () {
    if (!dangChoXacNhan) {
      dangChoXacNhan = true;
      nutXoaHet.textContent = "Bấm lần nữa để xóa hết";
      henGio = setTimeout(function () {
        dangChoXacNhan = false;
        nutXoaHet.textContent = "Xóa hết";
      }, 4000);
      return;
    }

    clearTimeout(henGio);
    dangChoXacNhan = false;
    nutXoaHet.textContent = "Xóa hết";

    danhSach = [];
    KhoLuu.xoa(KHOA_LUU);
    veDanhSach();
    oTrangThai.textContent = "Đã xóa hết lời nhắn.";
  });


  /* ---------- KHỞI ĐỘNG ---------- */

  capNhatDemChu();
  veDanhSach();
});
