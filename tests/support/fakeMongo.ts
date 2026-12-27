// 시험용 가짜 mongodb 패키지. 데이터는 메모리에만 있고 네트워크를 쓰지 않는다.
// 앱이 쓰는 명령만 흉내 내며, 모르는 명령은 조용히 통과시키지 않고 오류를 낸다

type Doc = { _id: string; count: number };
type ClientOptions = Record<string, unknown>;

// 운영 DB에는 없을 값. E2E 시험은 이 값이 보일 때만 시작한다 (checkFakeServer.ts).
// email은 한 번도 눌리지 않은 링크를 시험하려고 비워 둔다
export const SEED: Record<string, number> = {
  github: 1001,
  instagram: 2002,
  linkedin: 3003,
};

// 오류 응답에 내부 정보가 섞이는지 찾기 위한 표식
export const INTERNAL_DETAIL = "internal-host.example:27017";

let docs = new Map(Object.entries(SEED));
let clients: { uri: string; options: ClientOptions }[] = [];
let connectFailures = 0;
let operationsFail = false;

export const fakeDb = {
  reset() {
    docs = new Map(Object.entries(SEED));
    clients = [];
    connectFailures = 0;
    operationsFail = false;
  },
  failNextConnections(times: number) {
    connectFailures = times;
  },
  failOperations() {
    operationsFail = true;
  },
  counts: () => Object.fromEntries(docs),
  clients: () => clients,
};

function unsupported(command: string, value: unknown): never {
  throw new Error(`가짜 DB가 모르는 명령: ${command} ${JSON.stringify(value)}`);
}

function hasOnlyKeys(value: unknown, ...keys: string[]) {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.keys(value).every((key) => keys.includes(key))
  );
}

function checkOperation() {
  if (operationsFail) throw new Error(`write failed at ${INTERNAL_DETAIL}`);
}

const clicks = {
  find(filter: { _id: { $in: string[] } }) {
    if (
      !hasOnlyKeys(filter, "_id") ||
      !hasOnlyKeys(filter._id, "$in") ||
      !filter._id.$in?.every((id) => typeof id === "string")
    ) {
      unsupported("find", filter);
    }
    return {
      async toArray(): Promise<Doc[]> {
        checkOperation();
        return filter._id.$in.flatMap((_id) => {
          const count = docs.get(_id);
          return count === undefined ? [] : [{ _id, count }];
        });
      },
    };
  },

  async findOneAndUpdate(
    filter: { _id: string },
    update: { $inc: { count: number } },
    options: { upsert?: boolean; returnDocument?: "before" | "after" } = {},
  ): Promise<Doc | null> {
    if (!hasOnlyKeys(filter, "_id") || typeof filter._id !== "string") {
      unsupported("findOneAndUpdate filter", filter);
    }
    if (
      !hasOnlyKeys(update, "$inc") ||
      !hasOnlyKeys(update.$inc, "count") ||
      typeof update.$inc.count !== "number"
    ) {
      unsupported("findOneAndUpdate update", update);
    }
    if (!hasOnlyKeys(options, "upsert", "returnDocument")) {
      unsupported("findOneAndUpdate options", options);
    }
    checkOperation();

    const { _id } = filter;
    const before = docs.get(_id);
    if (before === undefined && !options.upsert) return null;
    const after = (before ?? 0) + update.$inc.count;
    docs.set(_id, after);

    // 실제 드라이버처럼, 따로 지정하지 않으면 바뀌기 전 문서를 돌려준다
    if (options.returnDocument === "after") return { _id, count: after };
    return before === undefined ? null : { _id, count: before };
  },
};

export class MongoClient {
  constructor(uri: string, options: ClientOptions = {}) {
    if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
      throw new Error("Invalid scheme, expected connection string");
    }
    clients.push({ uri, options });
  }

  async connect() {
    if (connectFailures > 0) {
      connectFailures -= 1;
      throw new Error(`connect ECONNREFUSED ${INTERNAL_DETAIL}`);
    }
    return this;
  }

  db() {
    return {
      collection(name: string) {
        return name === "clicks" ? clicks : unsupported("collection", name);
      },
    };
  }
}
