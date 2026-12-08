import { MultipartArguments } from '../../../types';
import { ManagerMixin } from '../../mixins';
import { CrossborderInvoice } from '../../resources/v2/crossborderInvoice';

export class CrossborderInvoicesManager extends ManagerMixin<CrossborderInvoice> {
  static resource = 'crossborder_invoice';
  static methods = ['create'];

  /**
   * Upload the invoice that supports a crossborder transfer, as `multipart/form-data`.
   *
   * @param args - Must include `file`, and may include an `idempotency_key`
   * @returns The uploaded invoice
   */
  create(args?: MultipartArguments): Promise<CrossborderInvoice> {
    const { idempotency_key: idempotencyKey, ...fields } = args || {};
    return this._createMultipart(this.buildPath(), fields, idempotencyKey?.toString());
  }
}
