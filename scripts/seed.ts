/**
 * 예시 데이터(src/lib/data/mock.ts)를 MongoDB에 넣고 인덱스를 만듭니다.
 * 같은 id로 덮어쓰므로 여러 번 실행해도 중복되지 않습니다.
 *
 *   npm run db:seed
 */
import { MongoClient, ObjectId } from "mongodb";
import { albums, bulletins, notices, sermons } from "../src/lib/data/mock.ts";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI 가 없습니다. .env 파일을 확인하세요.");
  process.exit(1);
}

const toDoc = <T extends { id: string; date: string }>({ id, date, ...rest }: T) => ({
  _id: new ObjectId(id),
  ...rest,
  date: new Date(`${date}T00:00:00+09:00`),
});

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "ancc");

  const data = { sermons, notices, bulletins, albums };
  for (const [name, items] of Object.entries(data)) {
    const col = db.collection(name);
    const docs = items.map(toDoc);
    await col.bulkWrite(
      docs.map((doc) => ({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } })),
    );
    console.log(`✓ ${name}: ${docs.length}건`);
  }

  await Promise.all([
    db.collection("sermons").createIndex({ date: -1 }),
    db.collection("notices").createIndex({ pinned: -1, date: -1 }),
    db.collection("bulletins").createIndex({ date: -1 }),
    db.collection("albums").createIndex({ date: -1 }),
    // 상담 예약 (홈페이지에서 신청 → 관리자 페이지에서 처리). 인덱스를 만들면 컬렉션도 함께 생깁니다.
    db.collection("consultations").createIndex({ createdAt: -1 }),
    db.collection("consultations").createIndex({ status: 1, createdAt: -1 }),
    db.collection("consultations").createIndex({ phone: 1, createdAt: -1 }),
  ]);
  console.log("✓ 인덱스 생성 완료");
} finally {
  await client.close();
}
