/** 页面顶栏用的当前登录用户（前后端共用的类型；服务端由 $lib/server/auth 的 viewerOf() 生成） */
export interface Viewer {
	/** 对外展示的用户编号，从 100001 开始 */
	uid: number;
	/** 登录账号 */
	username: string;
	/** 显示的姓名 */
	name: string;
	/** 是不是管理员（users.role = 'admin'），顶栏菜单据此显示「用户管理」 */
	admin: boolean;
}
