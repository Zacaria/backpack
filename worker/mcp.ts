import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { Env } from './index';
import { instructions } from './instructions';
import { getSkill, getSettings, listSkills, saveSkill } from './skills';

const result=(data:Record<string,unknown>, text=JSON.stringify(data,null,2))=>({content:[{type:'text' as const,text}],structuredContent:data});
export function makeServer(env:Env,userId:string) {
 const server=new McpServer({name:'backpack',version:'0.1.0'},{instructions});
 server.registerTool('list_skills',{description:"Call this before writing anything in the user's name (posts, emails, messages) and when the user gives feedback on a text you wrote. Find the base voice and matching channel skills, then read them.",inputSchema:z.object({}).strict(),annotations:{readOnlyHint:true,openWorldHint:false}},async()=>result({skills:await listSkills(env.DB,userId),settings:await getSettings(env.DB,userId)}));
 server.registerTool('get_skill',{description:'Read the full skill before using it. Optionally select a historical version.',inputSchema:z.object({name:z.string(),version:z.number().int().positive().optional()}).strict(),annotations:{readOnlyHint:true,openWorldHint:false}},async({name,version})=>{try {const skill=await getSkill(env.DB,userId,name,version);return result({skill},`# ${skill.name} v${skill.version}\n\n${skill.content}`);} catch(e) {return {isError:true,content:[{type:'text',text:e instanceof Error ? e.message:'Could not read the skill.'}]};}});
 server.registerTool('save_skill',{description:'Save lasting voice preferences as a tidy SKILL.md. Follow update mode and show the returned diff to the user.',inputSchema:z.object({name:z.string(),content:z.string(),note:z.string().optional()}).strict(),annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false}},async({name,content,note})=>{try {const saved=await saveSkill(env.DB,userId,name,content,'mcp',note);const line=saved.changed ? `Saved ${name} v${saved.version}.` : `No change: ${name} stays at v${saved.version}.`; return result(saved,`${line}\n\n\`\`\`diff\n${saved.diff}\n\`\`\`\n\nShow this diff to the user.\n${env.APP_ORIGIN}/skills/${encodeURIComponent(name)}`);} catch(e) {return {isError:true,content:[{type:'text',text:e instanceof Error ? e.message:'Could not save the skill.'}]};}});
 server.registerTool('get_settings',{description:'Check update mode and excerpt permission before building or updating a skill.',inputSchema:z.object({}).strict(),annotations:{readOnlyHint:true,openWorldHint:false}},async()=>{const settings=await getSettings(env.DB,userId); return result({...settings,meaning:'auto saves lasting changes immediately; confirm requires user agreement first. excerpts permits short non-personal examples; otherwise paraphrase.'});});
 return server;
}
