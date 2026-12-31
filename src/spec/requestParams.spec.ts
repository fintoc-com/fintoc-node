import test from 'ava';
import axios from 'axios';
import sinon, { SinonStub } from 'sinon';

import { Fintoc } from '../lib/core';

// The client caches its axios instance, so every test shares one stubbed request
const request: SinonStub = sinon.stub();
let create: SinonStub;

test.before(() => {
  create = sinon.stub(axios, 'create').returns({ request } as any);
});

test.after.always(() => create.restore());

test.beforeEach(() => {
  request.reset();
  request.resolves({ data: {} });
});

test.serial('manager delete sends no query parameters', async (t) => {
  await new Fintoc('sk_test_delete').v2.recipients.delete('rcp_123');

  const config = request.firstCall.args[0];
  t.is(config.method, 'delete');
  t.true(config.url.endsWith('/v2/recipients/rcp_123'));
  t.deepEqual(config.params, {});
});

test.serial('nested delete resolves the path without sending its placeholders', async (t) => {
  await new Fintoc('sk_test_delete').v2.subscriptions.items.delete('si_123', {
    subscription_id: 'sub_123',
  });

  const config = request.firstCall.args[0];
  t.true(config.url.endsWith('/v2/subscriptions/sub_123/items/si_123'));
  t.deepEqual(config.params, {});
});

test.serial('nested update sends only the body fields', async (t) => {
  await new Fintoc('sk_test_update').v2.invoices.lines.update('il_123', {
    invoice_id: 'in_123',
    quantity: 2,
  });

  const config = request.firstCall.args[0];
  t.is(config.method, 'patch');
  t.true(config.url.endsWith('/v2/invoices/in_123/lines/il_123'));
  t.deepEqual(JSON.parse(config.data), { quantity: 2 });
});

test.serial('actions send neither path_ nor idempotency_key in the body', async (t) => {
  await new Fintoc('sk_test_cancel').refunds.cancel('re_123', { idempotency_key: 'idem_123' });

  const config = request.firstCall.args[0];
  t.true(config.url.endsWith('/v1/refunds/re_123/cancel'));
  t.deepEqual(JSON.parse(config.data), {});
  t.is(config.headers['Idempotency-Key'], 'idem_123');
});

test.serial('payment link cancel is a PATCH with an empty body', async (t) => {
  await new Fintoc('sk_test_cancel').paymentLinks.cancel('pl_123');

  const config = request.firstCall.args[0];
  t.is(config.method, 'patch');
  t.true(config.url.endsWith('/v1/payment_links/pl_123/cancel'));
  t.deepEqual(JSON.parse(config.data), {});
});

test.serial('refresh intent create sends its arguments as query parameters', async (t) => {
  await new Fintoc('sk_test_refresh').refreshIntents.create({
    link_token: 'link_token',
    refresh_type: 'historical',
  });

  const config = request.firstCall.args[0];
  t.is(config.method, 'post');
  t.true(config.url.endsWith('/v1/refresh_intents'));
  t.deepEqual(config.params, { link_token: 'link_token', refresh_type: 'historical' });
  t.is(config.data, undefined);
});

test.serial('refresh intent create sends bank_account_ids as a bracketed query array', async (t) => {
  await new Fintoc('sk_test_refresh').refreshIntents.create({
    link_token: 'link_token',
    bank_account_ids: ['acc_123', 'acc_456'],
  });

  const config = request.firstCall.args[0];
  t.deepEqual(config.params, { link_token: 'link_token', bank_account_ids: ['acc_123', 'acc_456'] });
  t.is(config.data, undefined);
  const uri = decodeURIComponent(axios.getUri({ url: config.url, params: config.params }));
  t.true(uri.endsWith('?link_token=link_token&bank_account_ids[]=acc_123&bank_account_ids[]=acc_456'));
});

test.serial('payment method installments sends amount and currency as query parameters', async (t) => {
  const installmentOptions = [
    { count: 3, financed_by: 'merchant' },
    { count: 6, financed_by: 'issuer' },
  ];
  request.resolves({ data: { available_installments: [3, 6], installment_options: installmentOptions } });

  const installments = await new Fintoc('sk_test_installments').v2.paymentMethods.installments(
    'pm_123',
    { amount: 100000, currency: 'CLP' },
  );

  const config = request.firstCall.args[0];
  t.is(config.method, 'get');
  t.true(config.url.endsWith('/v2/payment_methods/pm_123/installments'));
  t.deepEqual(config.params, { amount: 100000, currency: 'CLP' });
  t.deepEqual(installments.available_installments, [3, 6]);
  t.deepEqual(
    installments.installment_options.map(({ count, financed_by }: Record<string, unknown>) => ({ count, financed_by })),
    installmentOptions,
  );
});
