/** Local encyclopedia entries — keyed lookup via slug / aliases / name overlap */

export function slugifyFlowerName(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** @typedef {{
 *   common_name: string,
 *   scientific_name: string,
 *   description: string,
 *   habitat: string,
 *   care: { watering: string, sunlight: string, soil: string },
 *   meaning: string
 * }} FlowerRecord */

/** @type {(FlowerRecord & { slug: string, aliases?: string[] })[]} */
export const FLOWER_DATABASE = [
  {
    slug: "rose",
    aliases: ["rosa", "rose flower", "rose"],
    common_name: "Hoa hồng",
    scientific_name: "Rosa spp.",
    description:
      "Hoa hồng là bụi gỗ được trồng rộng rãi nhờ hương thơm và vô số dạng hoa — từ giống lùn trên ban công đến loài leo giàn.",
    habitat:
      "Phân bố ôn đới trên khắp thế giới; rất nhiều giống lai phục vụ vườn nhà và chậu cảnh.",
    care: {
      watering:
        "Cây đã trưởng thành tưới sâu khoảng 1 lần/tuần; chậu thoát nước nhanh nên tưới khi lớp đất trên cùng khô khoảng 2–3 cm.",
      sunlight:
        "Ưu tiên ít nhất 6 giờ nắng trực tiếp/ngày để ra hoa đều; vùng nóng có thể che bớt nắng buổi chiều.",
      soil:
        "Đất tơi xốp, giàu mùn và thoát nước tốt; phủ gốc giữ ẩm ổn định và bảo vệ rễ.",
    },
    meaning:
      "Thường tượng trưng cho tình yêu và sự ngưỡng mộ — đỏ là đam mê, vàng là tình bạn, trắng là trong trắng.",
  },
  {
    slug: "sunflower",
    aliases: ["common sunflower", "sunflower"],
    common_name: "Hoa hướng dương",
    scientific_name: "Helianthus annuus",
    description:
      "Cây một năm cao, nổi bật với đĩa hoa vàng lớn quay về phía mặt trời (hoa non có xu hướng quang hướng nhẹ). Hạt là thức ăn chim và người đều dùng được.",
    habitat:
      "Xuất phát thảo nguyên Bắc Mỹ, hiện có mặt khắp cánh đồng nắng và vườn nhà.",
    care: {
      watering:
        "Giữ ẩm vừa phải khi nảy mầm và lớn nhanh; cây trưởng thành chịu được hạn ngắn.",
      sunlight:
        "Cần nắnh đầy đủ — khoảng 8 giờ/ngày lý tưởng — để thân cứng và đầu hoa to.",
      soil:
        "Đất màu mỡ, thoát nước tốt; giống khổng lồ nên chống gió bằng cọc khi cần.",
    },
    meaning:
      "Gợi nhớ sự ấm áp, trung thành và lạc quan — cánh hoa hướng về ánh sáng như điềm báo điều tốt lành.",
  },
  {
    slug: "tulip",
    aliases: ["tulip"],
    common_name: "Hoa tulip",
    scientific_name: "Tulipa spp.",
    description:
      "Củ mùa xuân nở cốc hoa sau kỳ ngủ đông — đặc trưng của các luống hoa ôn đới.",
    habitat:
      "Vùng núi Trung Á được nhân giống khắp nơi; nhiều giống cần giai đoạn lạnh để ra hoa đẹp.",
    care: {
      watering:
        "Tưới sau khi trồng; giữ ẩm vừa phải khi lá và hoa đang phát triển rồi giảm dần.",
      sunlight:
        "Nắng đầy đến bán phần sáng tùy cultivar.",
      soil:
        "Đất cát pha thịt thoát nước nhanh khi củ nghỉ — mùa hè ngập úng dễ làm củ thối.",
    },
    meaning:
      "Trong văn hóa Ba Tư gắn với tình yêu hoàn hảo và sự đổi mới; lịch sử tulip Hà Lan khiến loài hoa này trở thành biểu tượng của vẻ đẹp thoáng qua.",
  },
  {
    slug: "orchid",
    aliases: ["moon orchid", "moth orchid", "phalaenopsis", "orchid"],
    common_name: "Hoa lan",
    scientific_name: "Họ Lan (Orchidaceae)",
    description:
      "Một trong những họ thực vật lớn nhất — có loài bám cây (phụ sinh), có loài mọc đất — nổi tiếng với các cánh hoa đối xứng tinh xảo.",
    habitat:
      "Tùy loài: tán rừng nhiệt đới hoặc khu rừng ôn đới ẩm.",
    care: {
      watering:
        "Với lan hồ điệp: để giá thể gần khô giữa hai lần tưới ngấm và ráo hoàn toàn.",
      sunlight:
        "Ánh sáng gián tiếp sáng trong nhà; tránh nắng trưa chiếu trực tiếp.",
      soil:
        "Giá thể vỏ thông hoặc rêu thoáng khí, mô phỏng rễ treo trên cành.",
    },
    meaning:
      "Biểu trưng cho sự tinh tế, hiếm có và phong thái thanh lịch lâu bền.",
  },
  {
    slug: "daisy",
    aliases: ["english daisy", "oxeye daisy", "daisy"],
    common_name: "Hoa cúc họng đồng",
    scientific_name: "Bellis perennis / các loài Leucanthemum",
    description:
      "Họ hoa tụ gồm cánh ray và đĩa giữa — thường thấy trong vườn cottage và thảm cỏ.",
    habitat:
      "Đồng cỏ và bãi cỏ châu Âu, đã thích nghi rộng khắp.",
    care: {
      watering:
        "Giữ ẩm đều khi mới trồng; sau khi bén rễ khá chịu hạn nhẹ.",
      sunlight:
        "Nắng đầy giúp hoa dày và rực rỡ.",
      soil:
        "Đất vườn trung bình, bón ít — phân quá tay dễ lá um mà ít hoa.",
    },
    meaning:
      "Thường gắn với sự trong trắng và tình cảm chân thành — cánh hoa như niềm tin vào điều tốt.",
  },
  {
    slug: "lavender",
    aliases: ["lavender"],
    common_name: "Oải hương",
    scientific_name: "Lavandula spp.",
    description:
      "Bụi cây có hương đặc trưng của vùng Địa Trung Hải, nụ hoa thành bông thẳng đứng thu hút ong bướm.",
    habitat:
      "Sườn đá thoát nước nhanh — khi đã thích nghi thì chịu nắng nóng tốt.",
    care: {
      watering:
        "Khi đã lớn chỉ cần tưới sâu thưa thớt; úng gốc dễ thối.",
      sunlight:
        "Nắng trực tiếp càng lâu tinh dầu càng đậm.",
      soil:
        "Đất thoát nước, hơi kiềm — có thể trộn perlite cho chậu.",
    },
    meaning:
      "Thường nhắc đến sự thư thái và chân thành — bó khô treo trong nhà mang hình ảnh yên bình.",
  },
  {
    slug: "lotus",
    aliases: ["lotus"],
    common_name: "Sen",
    scientific_name: "Nelumbo nucifera",
    description:
      "Thực vật thủy sinh lâu năm — hoa và lá nổi thanh khiết trên mặt ao bùn đặc.",
    habitat:
      "Ao hồ nước đứng ở châu Á, có vai trò trong nhiều nghi lễ và văn hóa.",
    care: {
      watering:
        "Trồng trong chậu ngập hoặc ao — ngọn và lá nổi, phần thân chìm dưới nước.",
      sunlight:
        "Ít nhất khoảng 6 giờ nắng/ngày để nụ phát triển tốt.",
      soil:
        "Bùn sét giàu dinh dưỡng cho đế — bón viên chậm liều nhẹ.",
    },
    meaning:
      "Biểu tượng tái sinh và giác ngộ — nở đẹp trên nền bùn nhưng không vướng vết nhơ.",
  },
  {
    slug: "cherry-blossom",
    aliases: ["sakura", "cherry blossom"],
    common_name: "Hoa anh đào",
    scientific_name: "Prunus serrulata",
    description:
      "Hoa phớt hồng trắng nở ngắn ngày phủ khắp tán trước khi lá phủ kín.",
    habitat:
      "Vườn ôn đới Đông Á được nhân rộng làm cảnh đường phố và công viên.",
    care: {
      watering:
        "Tưới đều cho cây non; cây già chịu hạn xen kẽ.",
      sunlight:
        "Nắng đầy khuyến khích ra nhiều hoa.",
      soil:
        "Đất màu mỡ ẩm nhưng thoát nước — tránh nền cỏ đạp chặt quanh gốc.",
    },
    meaning:
      "Ở Nhật Bản nhắc đến cảm giác trước vẻ đẹp thoáng qua — cánh anh đào rơi nhanh như nhắc ta trân trọng khoảnh khắc.",
  },
  {
    slug: "marigold",
    aliases: ["english marigold", "tagetes", "marigold"],
    common_name: "Cúc vạn thọ",
    scientific_name: "Tagetes spp. / Calendula officinalis",
    description:
      "Cánh có tinh dầu nồng — vừa làm màu thực phẩm vừa trồng luống ranh để giảm sâu bọ.",
    habitat:
      "Nhiệt đới châu Mỹ — được trồng rộng khắp ven luống nắng.",
    care: {
      watering:
        "Để mặt đất khô nhẹ giữa các lần tưới, trừ lúc nắng hạn gay gắt.",
      sunlight:
        "Nắng đầy giữ màu cánh đậm.",
      soil:
        "Độ phì trung bình — đất quá sung dinh dưỡng dễ lá xanh um mà ít nụ.",
    },
    meaning:
      "Trong lễ Día de Muertos của Mexico gắn với hiến tế và nhớ người đã khuất.",
  },
  {
    slug: "hibiscus",
    aliases: ["hibiscus"],
    common_name: "Dâm bụt",
    scientific_name: "Hibiscus rosa-sinensis",
    description:
      "Hoa loe cánh như loa trên cây bụi lá bóng — đặc trưng của không khí nhiệt đới.",
    habitat:
      "Khí hậu ẩm ấm; vùng lạnh có thể trồng chậu vào nhà kính hoặc trong nhà mùa đông.",
    care: {
      watering:
        "Giữ ẩm đều mùa sinh trưởng; mùa nghỉ trong nhà giảm tưới nhẹ.",
      sunlight:
        "Nắng trực tiếp sáng giúp ra nụ đều.",
      soil:
        "Đất chua nhẹ giàu mùn, luôn thoát nước.",
    },
    meaning:
      "Ở nhiều nơi biểu trưng cho vẻ đẹp mong manh và niềm tự hào phụ nữ.",
  },
  {
    slug: "jasmine",
    aliases: ["jasmine"],
    common_name: "Hoa nhài",
    scientific_name: "Jasminum spp.",
    description:
      "Dây leo hoặc bụi nhỏ — nổi tiếng hương ngọt nhất vào chiều tối hoặc đêm.",
    habitat:
      "Vùng nhiệt đới và ôn đới ấm — thường leo giàn hiên nhà.",
    care: {
      watering:
        "Ẩm đều trong giai đoạn ra hoa; giảm nước khi cây nghỉ hoặc sau quả.",
      sunlight:
        "Nắng sáng, chiều nhẹ bóng râm ở vùng nóng để cánh không cháy.",
      soil:
        "Đất giàu mùn tơi xốp, thoát nước.",
    },
    meaning:
      "Thường dùng trong vòng hoa cưới — gợi sự gắn kết và quyến rũ dịu dàng.",
  },
  {
    slug: "carnation",
    aliases: ["carnation"],
    common_name: "Hoa cẩm chướng",
    scientific_name: "Dianthus caryophyllus",
    description:
      "Cánh nhún xếp lớp, hương cay nhẹ — rất được ưa chuộng làm hoa cắt trong nhà.",
    habitat:
      "Nguồn gốc vùng Địa Trung Hải đá vôi — nhân giống lâu đời trong nhà kính và vườn ôn đới.",
    care: {
      watering:
        "Tưới gần gốc, tránh đọng nước kẽ lá và cổ hoa để giảm đốm nấm.",
      sunlight:
        "Nắng mát ôn đới giúp hoa bền nhất.",
      soil:
        "Đất thoát nước, hơi kiềm — có thể trộn đá vụn nhẹ.",
    },
    meaning:
      "Hồng cẩm chướng thường nhắn gửi lòng biết ơn và tình mẹ trong truyền thống phương Tây.",
  },
  {
    slug: "iris",
    aliases: ["yellow iris", "bearded iris", "iris"],
    common_name: "Diên vĩ",
    scientific_name: "Iris spp.",
    description:
      "Lá kiếm ôm những cánh hoa rơi (falls) và cánh đứng (standards) — đẹp ven ao và luống ẩm.",
    habitat:
      "Đất ôn đới ẩm đến khô — có loài củ, có loài thân rhizome.",
    care: {
      watering:
        "Rhizome không thích úng cổ — trừ các loài iris thủy sinh chịu đứng nước.",
      sunlight:
        "Miền Bắc nắng đầy; miền nóng nên có bóng chiều.",
      soil:
        "Đất tơi có mùn — trồng rhizome nông, phơi một phần trên mặt đất.",
    },
    meaning:
      "Biểu tượng fleur-de-lis của Pháp gắn với lòng can đảm, trí tuệ và niềm tin.",
  },
  {
    slug: "peony",
    aliases: ["peony"],
    common_name: "Mẫu đơn",
    scientific_name: "Paeonia spp.",
    description:
      "Cây thảo hoặc bụi gỗ — hoa lớn nhiều lớp cánh, thơm sang trọng.",
    habitat:
      "Rừng ôn đới phương Bắc — lâu đời là cảnh quan vườn nhà.",
    care: {
      watering:
        "Tưới sâu khi thành lập bụi; phủ gốc giữ ẩm — kiến trên nụ thường vô hại.",
      sunlight:
        "Cần lạnh giá đông và nắng xuân để nụ nở với giống thảo.",
      soil:
        "Đất trung tính giàu mùn — không vùi quá sâu chỗ mầm củ.",
    },
    meaning:
      "Ở phương Đông thường gắn với phú quý, hạnh phúc và vẻ đẹp kín đáo.",
  },
  {
    slug: "hydrangea",
    aliases: ["hydrangea"],
    common_name: "Cẩm tú cầu",
    scientific_name: "Hydrangea spp.",
    description:
      "Chùm hoa dạng cầu hoặc đĩa ren — màu có thể biến theo độ chua của đất (lam ngả xanh).",
    habitat:
      "Rừng ẩm Đông Á — phổ biến làm cảnh ban công bán râm.",
    care: {
      watering:
        "Khát nước giữa hè — phủ gốc giữ ẩm và giảm dao động pH đất đột ngột.",
      sunlight:
        "Nắng sáng + chiều râm ở vùng nóng để lá không héo.",
      soil:
        "Đất giàu mùn, ẩm nhưng thoát — chỉnh màu bằng sunfat nhôm cần theo hướng dẫn an toàn.",
    },
    meaning:
      "Ở Nhật gắn với lòng biết ơn và xin lỗi chân thành — cụm hoa đông đặc mang ý đoàn kết.",
  },
  {
    slug: "chrysanthemum",
    aliases: ["chrysanthemum"],
    common_name: "Hoa cúc mẫu đơn (hoa cúc đại đóa)",
    scientific_name: "Chrysanthemum × morifolium",
    description:
      "Hoa thu cánh xẻ tinh xảo — đặc trưng lễ hội và họa tiết gốm Á Đông.",
    habitat:
      "Giống lai Đông Á — ngành hoa trang trí toàn cầu.",
    care: {
      watering:
        "Ẩm đều, không để lá úớt đêm khuya — giảm sương mai và giãn cách giúp tránh nấm.",
      sunlight:
        "Ánh sáng mạnh giúp cành cứng cây nhỏ gọn.",
      soil:
        "Đất màu mỡ — ngắt ngọn đến giữa hè để bụi phân nhánh đều.",
    },
    meaning:
      "Biểu trưng cho tuổi thọ và niềm vui — lâu đời gắn với biểu tượng của hoàng gia Nhật Bản.",
  },
  {
    slug: "daffodil",
    aliases: ["daffodil"],
    common_name: "Thủy tiên vàng",
    scientific_name: "Narcissus spp.",
    description:
      "Củ có loa hoa vàng báo hiệu xuân — nai thường ít đụng đến, củ nhân nhanh.",
    habitat:
      "Đồng cỏ châu Âu lan vào cỏ và rìa rừng rụng lá.",
    care: {
      watering:
        "Mưa tự nhiên đủ khi củ ngủ hè — không cần tưới nhiều.",
      sunlight:
        "Nắng dưới tán cây rụng lá giống sinh thái hoang dã.",
      soil:
        "Thoát nước trung bình — trồng củ mũi xuống, sâu gấp ~3 lần chiều cao củ.",
    },
    meaning:
      "Thần thoại Narcissus nhắc phản chiếu và kiêu căng — đời thường hoa báo xuân và chiến thắng giá lạnh.",
  },
  {
    slug: "bougainvillea",
    aliases: ["bougainvillea"],
    common_name: "Hoa giấy",
    scientific_name: "Bougainvillea spp.",
    description:
      "Lá bắc màu phủ kín dây gai — phổ biến phủ cổng và ban công vùng nóng.",
    habitat:
      "Brazil — khắp vùng nhiệt đới và cận nhiệt đới.",
    care: {
      watering:
        "Chịu hạn — hơi ép nước nhẹ đôi khi giúp ra màu lá bắc đậm hơn.",
      sunlight:
        "Nắng gắt nhất có thể; trong nhà cần cửa sổ cực sáng.",
      soil:
        "Đất nghèo nhẹ thoát nước — hạn chế phân đạm để tránh chỉ lá ít hoa.",
    },
    meaning:
      "Thường gắn với lòng hiếu khách và nhiệt huyết — cổng vòm đầy hoa giấy mời vào nhà.",
  },
  {
    slug: "snapdragon",
    aliases: ["snapdragon"],
    common_name: "Hoa mõm sói",
    scientific_name: "Antirrhinum majus",
    description:
      "Hoa trên đỉnh thẳng đứng — bóp nhẹ hai má nở như mõm rồng nhỏ, thu hút chim ruồi.",
    habitat:
      "Chân đồi đá Địa Trung Hải — nhân giống rộng làm một năm hoặc hai năm.",
    care: {
      watering:
        "Ẩm đều khi đang có đài hoa — phủ gốc giữ rễ mát.",
      sunlight:
        "Ôn đới mát nắng đầy; vùng nóng nên che chiều để kéo dài đời hoa.",
      soil:
        "Đất giàu mùn — làm xốp đất sét; ngắt đọt non khuyến khích nhánh và đài hoa.",
    },
    meaning:
      "Dân gian cho rằng bóp hoa như mõm sói mở — gắn với những câu chuyện tinh nghịch và duyên dáng.",
  },
  {
    slug: "geranium",
    aliases: ["geranium"],
    common_name: "Phong lữ (geranium)",
    scientific_name: "Pelargonium spp.",
    description:
      "Lá có thể thơm — ra hoa liên tục trên ban công và chậu treo khắp thế giới.",
    habitat:
      "Vách đá Nam Phi — nhân giống phổ biến ở ôn đới ấm.",
    care: {
      watering:
        "Để khô nhẹ giữa các lần tưới — ghép nhựa không được đọng nước lâu.",
      sunlight:
        "Ít nhất 6 giờ nắng/ngày — bón phân loãng đều đặn để không làm đất quá sung.",
      soil:
        "Hỗn hợp thoáng, ít hoặc không dùng than bùn, có perlite — dễ nhân giống bằng hom.",
    },
    meaning:
      "Trong văn hóa Âu châu thế kỷ 19 gắn với tình bạn bền chặt và không khí ấm cúng trong nhà.",
  },
  {
    slug: "pansy",
    aliases: ["pansy"],
    common_name: "Hoa păng-xê",
    scientific_name: "Viola × wittrockiana",
    description:
      "Mặt hoa có “ria” nhẹ — chịu sương giá nhẹ, chuyển mùa giữa đông và xuân.",
    habitat:
      "Giống lai châu Âu — luống viền và giỏ treo.",
    care: {
      watering:
        "Ẩm đều — cắt hoa tàn giúp ra lứa mới.",
      sunlight:
        "Ôn đới mát nắng sáng; nơi nóng cần nửa ngày râm để cánh không nhăn.",
      soil:
        "Đất giàu mùn thoát nước — đề phòng sên ban đêm.",
    },
    meaning:
      "Trong văn học Anh thường gắn với hoài niệm và suy tưởng — hình thêu trên khăn tay như gửi kín không lời.",
  },
  {
    slug: "viola",
    aliases: ["violet"],
    common_name: "Hoa tím (violaceae nhỏ)",
    scientific_name: "Viola spp.",
    description:
      "Thấp hơn păng-xê — thơm nhẹ, thích hợp viền lối đi râm ẩm.",
    habitat:
      "Ôn đới râm — tự nhiên hóa lịch sự ven đá rêu.",
    care: {
      watering:
        "Ẩm đều — phủ gốc lá mục như tầng rừng.",
      sunlight:
        "Tán rải nắng kéo dài đời hoa khi hè nóng.",
      soil:
        "Chua nhẹ giàu mùn — trộn lá mục và compost.",
    },
    meaning:
      "Trong truyền thuyết Hy Lạp gắn với khiêm nhường — “vương miện hoa tím” là một ẩn dụ cổ điển.",
  },
  {
    slug: "red-ginger",
    aliases: ["red ginger"],
    common_name: "Hoa gừng đỏ",
    scientific_name: "Alpinia purpurata",
    description:
      "Cụm hoa lớn dạng bông mềm màu đỏ hồng hoặc trắng nổi trên thân giống tre — đặc trưng vườn nhiệt đới và hoa cắt.",
    habitat:
      "Đông Nam Á và Thái Bình Dương — thích ẩm ấm, tránh giá lạnh kéo dài.",
    care: {
      watering:
        "Giữ đất ẩm nhưng không úng; giảm tưới khi nhiệt thấp hoặc cây ít lá.",
      sunlight:
        "Ánh sáng sáng đến nắng nhẹ có che — tránh nắng trưa gay gắt làm lá úa.",
      soil:
        "Đất giàu mùn, thoát nước; có thể trộn xơ dừa và phân hữu cơ hoai mục.",
    },
    meaning:
      "Ở nhiều vùng nhiệt đới được xem là loài hoa rực rỡ, mang không khí tiệc ngoài trời và hiếu khách.",
  },
];

/**
 * @param {string} rawName label from classifier (may be lowercase phrase)
 * @returns {FlowerRecord | null}
 */
export function lookupFlowerDb(rawName) {
  if (!rawName || typeof rawName !== "string") return null;
  const normalized = rawName.trim().toLowerCase().replace(/\s+/g, " ");
  const slug = slugifyFlowerName(rawName);

  for (const row of FLOWER_DATABASE) {
    if (row.slug === slug) return stripMeta(row);
    if (row.common_name.toLowerCase() === normalized) return stripMeta(row);
    if (row.aliases?.some((a) => a.toLowerCase() === normalized)) return stripMeta(row);
  }

  for (const row of FLOWER_DATABASE) {
    if (normalized.includes(row.slug.replace(/-/g, " "))) return stripMeta(row);
    const cn = row.common_name.toLowerCase();
    if (normalized.includes(cn) || cn.includes(normalized)) return stripMeta(row);
    if (row.aliases?.some((a) => normalized.includes(a.toLowerCase()))) return stripMeta(row);
  }

  return null;
}

/** @param {FlowerRecord & { slug?: string, aliases?: string[] }} row */
function stripMeta(row) {
  const { common_name, scientific_name, description, habitat, care, meaning } = row;
  return {
    common_name,
    scientific_name,
    description,
    habitat,
    care: { ...care },
    meaning,
  };
}
