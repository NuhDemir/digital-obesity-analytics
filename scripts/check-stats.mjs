// Basit MongoDB istatistik kontrolü
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();

const db = client.db("digital_obesity");
const col = db.collection("surveyresponses");

const count = await col.countDocuments();
console.log("Toplam kayıt:", count);

const stats = await col
  .aggregate([
    {
      $group: {
        _id: null,
        avg_do: { $avg: "$do_ortalama" },
        avg_ae: { $avg: "$ae_ortalama" },
        avg_uyku: { $avg: "$uyku_suresi" },
        kadin: { $sum: { $cond: [{ $eq: ["$cinsiyet", 1] }, 1, 0] } },
        erkek: { $sum: { $cond: [{ $eq: ["$cinsiyet", 2] }, 1, 0] } },
      },
    },
  ])
  .toArray();

console.log("\n📊 İstatistikler:");
console.log("  • Dijital Obezite Ort:", stats[0].avg_do.toFixed(2));
console.log("  • Akademik Erteleme Ort:", stats[0].avg_ae.toFixed(2));
console.log("  • Uyku Süresi Ort:", stats[0].avg_uyku.toFixed(2), "saat");
console.log("  • Kadın:", stats[0].kadin);
console.log("  • Erkek:", stats[0].erkek);

await client.close();
