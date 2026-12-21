import type { Lang } from "./ui";

const fields = [
  "Cybersecurity",
  "Quantum Computing",
  "Cryptography",
  "Finance",
  "Business",
  "Marketing",
  "Public Health",
  "Medicine",
];
const translations: Record<Lang, string[]> = {
  en: fields,
  vi: [
    "Bảo mật",
    "Lượng tử",
    "Mật mã",
    "Tài chính",
    "Kinh doanh",
    "Marketing",
    "Y tế công cộng",
    "Y khoa",
  ],
  zh: [
    "网络安全",
    "量子计算",
    "密码学",
    "金融",
    "商业",
    "市场营销",
    "公共卫生",
    "医学",
  ],
  fr: [
    "Cybersécurité",
    "Calcul quantique",
    "Cryptographie",
    "Finance",
    "Entreprise",
    "Marketing",
    "Santé publique",
    "Médecine",
  ],
  es: [
    "Ciberseguridad",
    "Computación cuántica",
    "Criptografía",
    "Finanzas",
    "Negocios",
    "Marketing",
    "Salud pública",
    "Medicina",
  ],
  ru: [
    "Кибербезопасность",
    "Квантовые вычисления",
    "Криптография",
    "Финансы",
    "Бизнес",
    "Маркетинг",
    "Общественное здоровье",
    "Медицина",
  ],
  fil: [
    "Cybersecurity",
    "Quantum computing",
    "Kriptograpiya",
    "Pananalapi",
    "Negosyo",
    "Marketing",
    "Kalusugang publiko",
    "Medisina",
  ],
  th: [
    "ความปลอดภัยไซเบอร์",
    "คอมพิวเตอร์ควอนตัม",
    "วิทยาการเข้ารหัสลับ",
    "การเงิน",
    "ธุรกิจ",
    "การตลาด",
    "สาธารณสุข",
    "การแพทย์",
  ],
  ja: [
    "セキュリティ",
    "量子計算",
    "暗号技術",
    "金融",
    "ビジネス",
    "マーケティング",
    "公衆衛生",
    "医学",
  ],
  ko: [
    "사이버 보안",
    "양자 컴퓨팅",
    "암호학",
    "금융",
    "비즈니스",
    "마케팅",
    "공중 보건",
    "의학",
  ],
};
const aliases: Record<string, string[]> = {
  Cryptography: [
    "mã hóa",
    "mật mã hậu lượng tử",
    "post quantum",
    "encryption",
    "PQC",
  ],
  Cybersecurity: ["an toàn thông tin", "an ninh mạng", "security"],
  "Quantum Computing": ["máy tính lượng tử"],
  Finance: ["định giá", "đầu tư", "investment", "valuation"],
  Business: ["doanh nghiệp", "quản trị"],
  Marketing: ["tiếp thị", "định vị"],
  "Public Health": ["sức khỏe", "dịch tễ", "health"],
  Medicine: ["y học", "sức khỏe", "bác sĩ", "medical"],
};
export function fieldName(key: string, lang: Lang) {
  return translations[lang][fields.indexOf(key)] ?? key;
}
export function fieldTerms(key: string) {
  const index = fields.indexOf(key);
  return index < 0
    ? [key]
    : [
        ...Object.values(translations).map((row) => row[index]),
        ...aliases[key],
      ];
}
