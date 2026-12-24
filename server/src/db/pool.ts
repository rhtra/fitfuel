import {Pool} from 'pg';
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
export const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes('sslmode=require')?{rejectUnauthorized:false}:undefined,max:10});
