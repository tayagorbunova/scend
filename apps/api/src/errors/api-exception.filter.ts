import { Catch, Logger } from "@nestjs/common";
import type { ArgumentsHost, ExceptionFilter } from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { FIRST_SERVER_ERROR_STATUS, toApiError } from "./to-api-error.ts";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const { status, body } = toApiError(exception);

    if (status >= FIRST_SERVER_ERROR_STATUS) {
      this.logger.error(exception);
    }

    this.adapterHost.httpAdapter.reply(host.switchToHttp().getResponse(), body, status);
  }
}
