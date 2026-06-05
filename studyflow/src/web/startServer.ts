/**
 * Web服务器启动入口
 */
import { startServer } from './Server';

const port = parseInt(process.env.PORT || '3000', 10);
startServer(port);
