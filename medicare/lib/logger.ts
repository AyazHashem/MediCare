// Class-project-scoped structured logger. Swap for pino/winston before production.
import { getErrorMessage } from "@/lib/utils"

type LogMeta = Record<string, unknown>

function serialize(error: unknown): { message: string; stack?: string } {
  return {
    message: getErrorMessage(error),
    stack: error instanceof Error ? error.stack : undefined,
  }
}

export const logger = {
  error(context: string, error: unknown, meta?: LogMeta) {
    console.error(
      JSON.stringify({
        level: "error",
        context,
        ...serialize(error),
        ...meta,
        timestamp: new Date().toISOString(),
      }),
    )
  },
}
