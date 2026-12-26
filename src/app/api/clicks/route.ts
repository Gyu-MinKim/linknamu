import { NextResponse } from "next/server";
import { links } from "@/lib/links";
import { getClicksCollection } from "@/lib/mongodb";

// 빌드 때의 값이 고정되지 않도록 요청마다 새로 조회한다
export const dynamic = "force-dynamic";

// 모든 링크의 클릭 수를 한 번에 조회
export async function GET() {
  try {
    const collection = await getClicksCollection();
    const docs = await collection
      .find({ _id: { $in: links.map((link) => link.id) } })
      .toArray();
    return NextResponse.json(
      Object.fromEntries(docs.map((doc) => [doc._id, doc.count])),
    );
  } catch (error) {
    console.error("클릭 수 조회 실패:", error);
    return NextResponse.json({ error: "조회 실패" }, { status: 500 });
  }
}

// 링크 하나의 클릭 수를 1 증가
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const link = links.find((item) => item.id === body?.id);
  if (!link) {
    return NextResponse.json({ error: "알 수 없는 링크" }, { status: 400 });
  }

  try {
    const collection = await getClicksCollection();
    const doc = await collection.findOneAndUpdate(
      { _id: link.id },
      { $inc: { count: 1 } },
      { upsert: true, returnDocument: "after" },
    );
    return NextResponse.json({ id: link.id, count: doc?.count });
  } catch (error) {
    console.error("클릭 수 저장 실패:", error);
    return NextResponse.json({ error: "저장 실패" }, { status: 500 });
  }
}
