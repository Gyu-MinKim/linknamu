import { MongoClient } from "mongodb";

// 개발 중 핫 리로드나 서버리스 재사용 때 연결이 계속 늘지 않도록 전역에 보관한다
const globalForMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
};

function getClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI 환경 변수가 없습니다.");

  if (!globalForMongo.mongoClientPromise) {
    globalForMongo.mongoClientPromise = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
    })
      .connect()
      .catch((error) => {
        // 실패한 연결은 버려서 다음 요청에서 다시 시도한다
        globalForMongo.mongoClientPromise = undefined;
        throw error;
      });
  }
  return globalForMongo.mongoClientPromise;
}

export async function getClicksCollection() {
  const client = await getClient();
  return client.db().collection<{ _id: string; count: number }>("clicks");
}
