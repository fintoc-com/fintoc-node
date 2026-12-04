import { ResourceArguments } from '../../types';
import { ManagerMixin } from '../mixins';
import { Payout } from '../resources/payout';
import { PayoutItem } from '../resources/payoutItem';

export class PayoutsManager extends ManagerMixin<Payout> {
  static resource = 'payout';
  static methods = ['list', 'get', 'listResources', 'listItems'];

  listResources(
    payoutId: string,
    args: ResourceArguments & { resource_type: string },
  ): Promise<any[] | AsyncGenerator<any>> {
    const path = `${this.buildPath()}/${payoutId}/resources`;
    return this._listAction(path, String(args.resource_type), args);
  }

  listItems(
    payoutId: string,
    args?: ResourceArguments,
  ): Promise<PayoutItem[] | AsyncGenerator<PayoutItem>> {
    const path = `${this.buildPath()}/${payoutId}/items`;
    return this._listAction(path, 'payout_item', args);
  }
}
