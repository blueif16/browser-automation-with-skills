import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '../.env') }); # 加载环境变量

export const CONFIG = {
  browserlessUrl: process.env.BROWSERLESS_URL || 'http://localhost:3000', # Browserless 服务地址
  browserlessToken: process.env.BROWSERLESS_TOKEN || 'your-secret-token', # 访问令牌
  profilesPath: path.join(__dirname, '../profiles/profiles.json') # 指纹配置文件路径
};
