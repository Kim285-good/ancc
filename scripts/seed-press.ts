/**
 * 언론보도 처음 자료(src/config/press.ts)를 MongoDB(press)로 옮깁니다.
 * 이미 기사가 있으면 아무것도 바꾸지 않습니다. (관리자 페이지에서 지운 기사가 되살아나지 않도록)
 *
 *   npm run db:seed-press
 */
import { MongoClient } from "mongodb";
import { pressArticles } from "../src/config/press.ts";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI 가 없습니다. .env 파일을 확인하세요.");
  process.exit(1);
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "ancc");
  const press = db.collection("press");

  await press.createIndex({ url: 1 }, { unique: true });
  await press.createIndex({ date: -1 });

  const count = await press.countDocuments();
  if (count > 0) {
    console.log(`${db.databaseName}.press 에 이미 ${count}건이 있어 그대로 두었습니다.`);
  } else {
    const now = new Date();
    const docs = pressArticles.map(({ date, ...rest }) => ({ ...rest, date: new Date(`${date}T00:00:00+09:00`), createdAt: now, updatedAt: now }));
    await press.insertMany(docs);
    console.log(`✓ ${db.databaseName}.press: ${docs.length}건`);
  }
} finally {
  await client.close();
}
