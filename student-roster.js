(()=>{
  const make=(className,names)=>Object.freeze(names.map((name,index)=>Object.freeze({
    id:`${className}-${String(index+1).padStart(3,'0')}`,
    name
  })));
  window.STUDENT_ROSTER=Object.freeze({
    10:Object.freeze({
      '10CB1':make('10CB1',[
        'Nguyễn Khánh Đông','Trịnh Thu Oanh','Nguyễn Ngọc Trâm','Nguyễn Thị Như Quỳnh','Hồ Ngọc Vân Anh','Nguyễn Nhựt Hào','Trần Minh Khương','Nguyễn Thị Ánh Thơ','Trần Nguyễn Kim Ngân','Nguyễn Thị Thanh Thảo','Giang Lê Hoàng Khôi','Nguyễn Quỳnh Thư','Nguyễn Đăng Khôi','Lê Thị Quế Trân','Nguyễn Huỳnh Thị Tuyết Trinh','Nguyễn Bảo Trâm','Nguyễn Quốc Khánh','Đoàn Minh Nhật','Phan Thị Thùy Dương','Lê Thị Diễm Xuân','Trần Ngọc Tiên','Võ Nguyễn Thiên Kim','Đỗ Như Ý','Phạm Đào Kiều Mi','Lương Ngọc Kim Hạnh','Nguyễn Thị Mỹ Quyên','Phạm Nhật Huy','Lại Thị Như Ý','Nguyễn Quốc Đạt','Lê Nguyễn Thị Huế Anh','Huỳnh Thanh Sơn','Trương Nguyễn Ngọc Trinh','Bùi Nguyễn Như Ý','Phạm Như Ý','Nguyễn Minh Tuấn','Nguyễn Văn Gia Tường'
      ]),
      '10CB2':make('10CB2',[
        'Nguyễn Lê Đinh','Nguyễn Thị Mỹ Diện','Nguyễn Hoàng Long','Lương Nguyễn Anh Duy','Đoàn Phước Tây','Bùi Trần Thái Bảo','Nguyễn Lê Minh Anh','Nguyễn Đăng Khôi','Nguyễn Thị Trâm Anh','Phạm Lê Minh Thắng','Nguyễn Minh Văn','Trần Thị Như Ý','Phạm Thị Ngọc Như','Trần Thị Thùy Trang','Nguyễn Đăng Khôi','Phạm Thái Thanh Tâm','Nguyễn Võ Thị Bích Trâm','Đỗ Thị Cẩm Ly','Bùi Phi Phi','Trần Vũ Quyền','Lê Hoàng Nhật','Lương Thanh Nhật Lâm','Nguyễn Huỳnh Ngọc Hân','Nguyễn Văn Tân','Phạm Công Vinh','Nguyễn Văn Nhựt','Nguyễn Nhựt Hào','Nguyễn Quy Tường','Đặng Ngọc Thái','Đỗ Văn Chí Khanh'
      ]),
      '10CB3':make('10CB3',[
        'Lê Nhật Anh','Nguyễn Hoàng Duy','Nguyễn Minh Duy','Trần Ánh Dương','Phạm Hải Đăng','Phan Thị Ngọc Giàu','Huỳnh Thị Ngọc Huyền','Đồng Chấn Khanh','Nguyễn Quốc Kiệt','Trần Quốc Bảo','Phan Văn Quốc Kiệt','Nguyễn Thị Mỹ Lệ','Nguyễn Thị Mỹ Liên','Ngô Thị Yến Linh','Nguyễn Thị Hà My','Phạm Nguyễn Thảo My','Trần Thị Ngọc Ngân','Phạm Khánh Ngọc','Mai Nhật Nhật','Bùi Thị Ngọc Nhiên','Bùi Thị Hồng Nhung','Cao Phi Nhung','Trần Thị Yến Pha','Võ Văn Phúc','Lê Nguyễn Như Quỳnh','Đồng Phước Thắng','Mai Quốc Thịnh','Nguyễn Quốc Thịnh','Nguyễn Thị Bảo Thy','Nguyễn Thị Cẩm Tiên','Huỳnh Ngọc Tiên','Lê Phước Tình','Trương Thảo Trang','Trần Minh Trí','La Nguyễn Sơn Tuyền','Huỳnh Thị Cát Tường','Bùi Hoàng Viên','Lê Hà Hoàng Viễn','Bùi Lê Tường Vy','Trần Thị Khánh Vy','Ngô Nguyễn Gia Tường','Phạm Nhật Huy','Phạm Trung Thiên','Nguyễn Thị Kim Quyên','Nguyễn Thị Bích Tuyền','Lê Minh Hùng'
      ]),
      '10CB4':make('10CB4',[
        'Tô Mỹ Duyên','Lê Hải Đăng','Trần Thế Định','Lê Hồ Phúc Đức','Nguyễn Nhựt Hào','Bùi Ngọc Hân','Lương Thị Trúc Hân','Nguyễn Thị Bảo Hân','Nguyễn Quốc Hùng','Nguyễn Khắc Huy','Trương Nhựt Huy','Đoàn Hoàng Khải','Trương Hoàng Khen','Đỗ Gia Kiệt','Nguyễn Minh Kiệt','Nguyễn Tường Lam','Lê Hoài Linh','Nguyễn Ngọc Thùy Linh','Châu Hồng My','Nguyễn Thị Như Ngọc','Nguyễn Trọng Nhân','Lê Hoài Nhớ','Lê Hoài Phúc','Lê Như Quỳnh','Lê Hoàng Thiện','Nguyễn Thị Ánh Thơ','Trần Quốc Thuận','Mai Thị Mỹ Thụy','Lê Hoài Thương','Lê Thị Cẩm Tiên','Trần Hoàng Tĩnh','Lê Thanh Trúc','Nguyễn Ngọc Tuyền','Đoàn Duy Tường','Lê Gia Tường','Nguyễn Văn Duy Tường','Nguyễn Phạm Thảo Vi','Nguyễn Thị Yến Vy','Võ Thị Ngọc Vy','Hồ Ngọc Như Ý','Nguyễn Hoàng Yên','Đoàn Nhựt Yến','Nguyễn Ngọc Yến','Nguyễn Thị Gia Bảo','Nguyễn Minh Đăng','Mai Trường Lam','Huỳnh Thị Phúc Khiêm'
      ])
    })
  });
})();
