const {PrismaClient}=require("./node_modules/@prisma/client");const p=new PrismaClient();
(async()=>{console.log(JSON.stringify(await p.demo.findMany(),null,1));console.log(JSON.stringify(await p.tutorial.findMany(),null,1));await p.$disconnect()})();
