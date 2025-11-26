// Prismaクライアントのシングルトンインスタンス
// このファイルはPrismaクライアントを初期化し、アプリケーション全体で再利用できるようにします

import { PrismaClient } from '@prisma/client'

// グローバル変数にPrismaクライアントを保存（開発時のホットリロード対策）
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Prismaクライアントのインスタンスを作成または再利用
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

// 開発環境でのみグローバル変数に保存（ホットリロード時の重複インスタンス化を防ぐ）
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

