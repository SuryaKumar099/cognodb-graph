import neo4j from "neo4j-driver";
import { config } from "./config.js";

export const driver = neo4j.driver(
  config.uri,
  neo4j.auth.basic(config.user, config.password),
  {
    maxConnectionPoolSize: 20,
    connectionAcquisitionTimeout: 10000
  }
);

export async function verifyDatabase() {
  const session = driver.session();
  try {
    await session.run("RETURN 1 AS ok");
    return true;
  } finally {
    await session.close();
  }
}

export async function closeDatabase() {
  await driver.close();
}


// import neo4j from 'neo4j-driver';
// import { config } from './config.js';

// const driver = neo4j.driver(
//   config.uri,
//   neo4j.auth.basic(
//     config.user,
//     config.password
//   )
// );

// export async function runQuery(query, params = {}) {
//   const session = driver.session();

//   try {
//     const result = await session.run(query, params);

//     return result.records.map((record) => {
//       const data = {};

//       record.keys.forEach((key) => {
//         const value = record.get(key);

//         if (neo4j.isInt(value)) {
//           data[key] = value.toNumber();
//         } else {
//           data[key] = value;
//         }
//       });

//       return data;
//     });
//   } finally {
//     await session.close();
//   }
// }

// export async function closeDriver() {
//   await driver.close();
// }

// export default driver;