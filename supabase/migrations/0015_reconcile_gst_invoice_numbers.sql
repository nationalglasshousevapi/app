-- 0015: reconcile document numbers with the GST-submitted invoice register.
--
-- Auto-numbering interleaved non-GST cash/mistri sales into the invoice
-- sequence, so GST-submitted invoices got wrong numbers. This renumbers
-- invoices to match GST 'Voucher No.' 1..66, December invoices to 67..73,
-- non-GST cash/mistri to 74..113, dedupes order/quotation numbers, deletes
-- a suspected duplicate, reconciles counters and adds a unique constraint.
-- Idempotent; single transaction.

begin;

-- 1) Delete suspected duplicate of GST voucher 61 (JOB TECH MOULD LLP 64959)
delete from documents where id = '4e43ad4f-bb79-4801-a116-2a0d579f6b9b'; -- MANISH JOB TECH 64959

-- 2) Renumber invoices to match GST vouchers + December + non-GST
update documents set doc_number = 'INV-26-27-0001' where id = '3ace020a-c372-4b46-aea2-39ad50d5bdc2';
update documents set doc_number = 'INV-26-27-0002' where id = '630e9fae-7bb1-407f-a2cc-fb418a964d8b';
update documents set doc_number = 'INV-26-27-0003' where id = '55b90777-f0d9-4e01-981e-48e4d6d132cc';
update documents set doc_number = 'INV-26-27-0004' where id = '408e5c28-18da-4c28-8665-400b97198f22';
update documents set doc_number = 'INV-26-27-0005' where id = '45cfbd67-6ac5-4eda-a313-bea71f5cbbcc';
update documents set doc_number = 'INV-26-27-0006' where id = '5cb69c18-6537-4b19-a856-6e3c889b816d';
update documents set doc_number = 'INV-26-27-0007' where id = '27234ded-2720-489e-b019-43c5f8f6ac6f';
update documents set doc_number = 'INV-26-27-0008' where id = 'c80ce39a-3b6d-42ea-8c92-56c45e1e734c';
update documents set doc_number = 'INV-26-27-0009' where id = '0f822b3a-5fed-4d9d-b69e-8e6df171f59e';
update documents set doc_number = 'INV-26-27-0010' where id = '7467b762-d48e-43ad-a25b-dae92eb8582d';
update documents set doc_number = 'INV-26-27-0011' where id = 'b3f8df74-1029-41f2-a420-caf94d2cc124';
update documents set doc_number = 'INV-26-27-0012' where id = '57c932c1-0ff4-4068-a267-0cfa92b7c9fd';
update documents set doc_number = 'INV-26-27-0013' where id = 'e2001cb1-dd25-4a0f-8238-8aea61f4ca2d';
update documents set doc_number = 'INV-26-27-0014' where id = '449b2bd2-acff-4604-9e97-45f037fc9ff7';
update documents set doc_number = 'INV-26-27-0015' where id = '60d259c4-78bc-4936-ab43-debb62af1f47';
update documents set doc_number = 'INV-26-27-0016' where id = '94cf239f-d203-4cbd-96fb-6fa1b2cdb32b';
update documents set doc_number = 'INV-26-27-0017' where id = '8a8afad3-c929-4743-a648-79eb0597c18b';
update documents set doc_number = 'INV-26-27-0021' where id = 'a19df78f-12d3-4241-8097-7d27f87d63f0';
update documents set doc_number = 'INV-26-27-0022' where id = 'cfa3190e-7075-4000-baea-b72c49ab4d93';
update documents set doc_number = 'INV-26-27-0023' where id = '3ebdb72e-cbf2-43fb-82bb-aa34aa4794ec';
update documents set doc_number = 'INV-26-27-0024' where id = '92bf36f9-2492-4373-885d-aa8a125c1f5c';
update documents set doc_number = 'INV-26-27-0025' where id = 'cb701ac6-75ad-4c76-8da7-0fc65c7934cf';
update documents set doc_number = 'INV-26-27-0026' where id = '71a1532a-08cb-4249-868d-a33e0006c2ea';
update documents set doc_number = 'INV-26-27-0027' where id = '47564763-f70a-4457-a0ad-a86643741ca0';
update documents set doc_number = 'INV-26-27-0028' where id = '1249519a-5445-4e85-a16b-46321b7724cf';
update documents set doc_number = 'INV-26-27-0029' where id = 'bbd2810a-03c9-47b6-9499-676266ea42a0';
update documents set doc_number = 'INV-26-27-0030' where id = '6be65362-b9f2-40c2-bad6-03a2bd93ead4';
update documents set doc_number = 'INV-26-27-0031' where id = 'fdabdd02-1c47-4266-944f-d913c93b1e5e';
update documents set doc_number = 'INV-26-27-0032' where id = 'b622f652-1c8f-44d7-88f2-7d183c57cff3';
update documents set doc_number = 'INV-26-27-0033' where id = '4c70252b-d9e7-4ecb-830e-ea749c5a98cf';
update documents set doc_number = 'INV-26-27-0034' where id = '59a9012c-ee97-456f-b5f2-a7533c8e12a6';
update documents set doc_number = 'INV-26-27-0035' where id = 'c508eba2-7c1f-47c7-b6ad-a064585b9982';
update documents set doc_number = 'INV-26-27-0036' where id = 'b46368c0-ead4-4943-aaba-e4508f7c1be1';
update documents set doc_number = 'INV-26-27-0037' where id = '772feb4b-43a8-4e10-b9f7-c93c6d65be7b';
update documents set doc_number = 'INV-26-27-0038' where id = 'a62e9d9c-3f56-45b8-9b1e-304c7a7fe236';
update documents set doc_number = 'INV-26-27-0039' where id = 'dc0aee84-0a06-4d8d-bbc7-ce923df5efe1';
update documents set doc_number = 'INV-26-27-0040' where id = 'cf5ac3a3-dffb-42a9-916a-09bee9e725be';
update documents set doc_number = 'INV-26-27-0041' where id = '51f88f9f-549b-455c-add1-9a2e80442ccf';
update documents set doc_number = 'INV-26-27-0042' where id = 'fe330a0d-c8fb-4018-8b6a-4d843d397891';
update documents set doc_number = 'INV-26-27-0043' where id = 'd7c98ed0-84f9-41eb-8b32-40b75fda0640';
update documents set doc_number = 'INV-26-27-0044' where id = 'bb4e3ec7-3aa1-4a24-9963-255f72681af8';
update documents set doc_number = 'INV-26-27-0045' where id = '2a0020b5-7dfe-47fb-b88c-ba99e844a722';
update documents set doc_number = 'INV-26-27-0046' where id = 'a583d8bd-2b0e-4746-8c69-dd5b5ed63bda';
update documents set doc_number = 'INV-26-27-0047' where id = '0554a212-c517-4989-93e7-c4b77bcdda89';
update documents set doc_number = 'INV-26-27-0048' where id = '7e2d3a73-eea3-4969-8eeb-69d21b9bbfa5';
update documents set doc_number = 'INV-26-27-0049' where id = '72b7724c-3631-4d9f-a27d-682e8d0f144b';
update documents set doc_number = 'INV-26-27-0050' where id = 'ef530391-24ca-45bb-afd5-d883432ca058';
update documents set doc_number = 'INV-26-27-0051' where id = 'de9d618d-9ebf-47a0-8868-b96f28f48b62';
update documents set doc_number = 'INV-26-27-0052' where id = 'd6c5efd4-7015-4b04-9a70-ad9eaac99a89';
update documents set doc_number = 'INV-26-27-0053' where id = '489c192b-f79a-4d18-871c-c47b3adc31d1';
update documents set doc_number = 'INV-26-27-0054' where id = '180574a1-42ff-4941-b83e-8e3b438daba8';
update documents set doc_number = 'INV-26-27-0055' where id = 'b5e6fcee-7e53-4d39-9bd7-b0a0afc3dfa3';
update documents set doc_number = 'INV-26-27-0056' where id = '79972faf-6ad4-4391-ad59-a471d6e7b21e';
update documents set doc_number = 'INV-26-27-0057' where id = '5643b85a-a62b-4e98-9a16-1a1bd6658e0e';
update documents set doc_number = 'INV-26-27-0058' where id = 'fe8d0866-b53a-4441-9c9b-a3803ac583f6';
update documents set doc_number = 'INV-26-27-0059' where id = 'd65d8d68-d840-4750-adba-efbd9f34aa6e';
update documents set doc_number = 'INV-26-27-0060' where id = 'e35943de-d73c-4114-a49f-3c2232879dde';
update documents set doc_number = 'INV-26-27-0061' where id = 'b8d17a64-f298-4113-bad2-d484a7514ed9';
update documents set doc_number = 'INV-26-27-0062' where id = '5d3a7398-737a-45df-a008-5504238f5b3b';
update documents set doc_number = 'INV-26-27-0063' where id = '188dacd5-4f1e-4a2d-a256-f874178325e6';
update documents set doc_number = 'INV-26-27-0064' where id = 'b7c35f5c-0cd2-467a-a65f-62213960d736';
update documents set doc_number = 'INV-26-27-0065' where id = '204cb65e-b16c-443c-aef7-8da77415a19c';
update documents set doc_number = 'INV-26-27-0066' where id = 'f7e68a90-8281-4fa2-ad52-f462f8c8c4b9';
update documents set doc_number = 'INV-26-27-0067' where id = 'bc018191-f94b-40b3-ab09-831e124e38f4';
update documents set doc_number = 'INV-26-27-0068' where id = '538a6ddb-97bf-41f2-aa5c-89b9b29e1667';
update documents set doc_number = 'INV-26-27-0069' where id = '53bf7bc8-4e17-4482-a1fa-1ee79e29890a';
update documents set doc_number = 'INV-26-27-0070' where id = 'f43a6dbe-e60e-42a2-bf00-f63ba4c2244f';
update documents set doc_number = 'INV-26-27-0071' where id = '8522bbb8-2586-4e0c-998b-0983444a545c';
update documents set doc_number = 'INV-26-27-0072' where id = 'e5ea289b-ac8a-4792-b490-0d7beaf436ec';
update documents set doc_number = 'INV-26-27-0073' where id = 'eba95877-5a70-47a4-8f90-7846054317df';
update documents set doc_number = 'INV-26-27-0074' where id = 'eacd80f8-3ade-46f3-890d-155fd761bf41';
update documents set doc_number = 'INV-26-27-0075' where id = 'efcda7f7-23c1-401b-8107-ab1eb2a0b754';
update documents set doc_number = 'INV-26-27-0076' where id = '43d77ce1-900a-40cc-86c4-880f0addb65c';
update documents set doc_number = 'INV-26-27-0077' where id = '81fd2c6a-74ff-4797-a41a-81b2e3a18bb2';
update documents set doc_number = 'INV-26-27-0078' where id = '8c68c802-998d-4a06-ae1b-ab4dcbea9fd4';
update documents set doc_number = 'INV-26-27-0079' where id = 'fd548cba-67f2-4ef6-a422-ebdd0e63bd4e';
update documents set doc_number = 'INV-26-27-0080' where id = '514c4864-6a50-48a0-b9f8-ecf0c0f03505';
update documents set doc_number = 'INV-26-27-0081' where id = '20e12d1c-146c-46b1-9b2d-35c7e9d57144';
update documents set doc_number = 'INV-26-27-0082' where id = '9feb0e75-6beb-423e-ac38-5c0a82cd156b';
update documents set doc_number = 'INV-26-27-0083' where id = '38ddb528-d030-4120-982f-c4c566f058eb';
update documents set doc_number = 'INV-26-27-0084' where id = 'dc3524ce-9269-40ba-86f0-1165baa5325c';
update documents set doc_number = 'INV-26-27-0085' where id = '54e8b0ec-dc45-4ae3-84d3-4ee053556be4';
update documents set doc_number = 'INV-26-27-0086' where id = '22cd613c-453b-42ad-b13d-62750a61e9c5';
update documents set doc_number = 'INV-26-27-0087' where id = '2e2961bf-b4a3-42a3-ac44-ed25b2a933a8';
update documents set doc_number = 'INV-26-27-0088' where id = '86c7c8da-5c02-4d27-b4c5-2c0d19b2bd52';
update documents set doc_number = 'INV-26-27-0089' where id = '3131e52b-1706-4f3e-8718-a898f6910b91';
update documents set doc_number = 'INV-26-27-0090' where id = '9595a890-04d3-4961-b495-d00125a01732';
update documents set doc_number = 'INV-26-27-0091' where id = '8750c090-30f1-426d-99da-7493b20ad29f';
update documents set doc_number = 'INV-26-27-0092' where id = '731c11d1-ad43-4365-b61d-b25ab8ba3b2e';
update documents set doc_number = 'INV-26-27-0093' where id = '09bc393a-f496-4f46-983f-e1f8f0b97260';
update documents set doc_number = 'INV-26-27-0094' where id = '031cf3d6-daef-4283-a982-7c2305b851f4';
update documents set doc_number = 'INV-26-27-0095' where id = '95f94abb-3ca6-440a-bc7f-ce94afed633d';
update documents set doc_number = 'INV-26-27-0096' where id = '602c70b9-67e3-49de-bb71-68528f590ec6';
update documents set doc_number = 'INV-26-27-0097' where id = 'd8571c7f-ec15-4305-8874-5ea03a13acfa';
update documents set doc_number = 'INV-26-27-0098' where id = '0c760885-0def-4716-ab2c-cf944d060069';
update documents set doc_number = 'INV-26-27-0099' where id = 'ee4490d7-99f1-4652-9b83-9ebc94905ced';
update documents set doc_number = 'INV-26-27-0100' where id = '6e016595-1ced-47a6-a88d-5d34abfa6046';
update documents set doc_number = 'INV-26-27-0101' where id = '33aaf3aa-d3e7-4df4-b68d-e7bc244005a8';
update documents set doc_number = 'INV-26-27-0102' where id = '10edf269-800c-474b-9acf-614176747e69';
update documents set doc_number = 'INV-26-27-0103' where id = '8a42464d-30dd-47b7-8805-b360da4785e0';
update documents set doc_number = 'INV-26-27-0104' where id = '2b4bb047-472d-47ee-917b-22a36e937440';
update documents set doc_number = 'INV-26-27-0105' where id = 'b9223611-e6b7-4df5-84dc-2e685fb2798f';
update documents set doc_number = 'INV-26-27-0106' where id = 'a3c1db05-bd94-486d-a8e4-8d8b384c43cf';
update documents set doc_number = 'INV-26-27-0107' where id = 'c98a00aa-4a0a-434b-87be-a3583b462fee';
update documents set doc_number = 'INV-26-27-0108' where id = '9316331b-7f1e-4586-a562-31b744f9fa46';
update documents set doc_number = 'INV-26-27-0109' where id = 'e6d59e42-3068-4328-aa4e-651cce39192d';
update documents set doc_number = 'INV-26-27-0110' where id = '56bd71ab-7794-49ed-bf16-b118fd47d3ac';
update documents set doc_number = 'INV-26-27-0111' where id = '7f0393e3-aa53-4a4d-8eb1-19cbabf7895d';
update documents set doc_number = 'INV-26-27-0112' where id = 'd6320600-0a97-4ddd-a37c-059f9a0a87fc';
update documents set doc_number = 'INV-26-27-0113' where id = '69293c7d-429d-47da-bf70-1236a1dad150';

-- 3) Dedupe order numbers
update documents set doc_number = 'ORD-26-27-0085' where id = '4bdde656-7357-4de5-a993-5634ac8d5af0';
update documents set doc_number = 'ORD-26-27-0086' where id = '291cf533-90b5-480b-81fa-5954d8943586';
update documents set doc_number = 'ORD-26-27-0087' where id = '2155be38-d100-45f4-8534-99756db99e6d';
update documents set doc_number = 'ORD-26-27-0088' where id = '27b22695-7300-4942-88a7-8df97618251f';

-- 4) Dedupe quotation numbers
update documents set doc_number = 'QTN-26-27-0062' where id = '2f0d4899-1852-4078-8f42-eb0b67c3779f';
update documents set doc_number = 'QTN-26-27-0063' where id = '4406f148-7905-44ad-9037-7250d2a5231c';
update documents set doc_number = 'QTN-26-27-0064' where id = '8760fe79-6f1d-4a44-8905-9c5007f4e034';
update documents set doc_number = 'QTN-26-27-0065' where id = 'f431c066-6aea-4733-8d4c-011e525fc29d';
update documents set doc_number = 'QTN-26-27-0066' where id = 'ed163cb4-164d-4a14-85ab-5118052b849c';
update documents set doc_number = 'QTN-26-27-0067' where id = 'b1c5cce8-365a-4990-aa2a-2da98c9ccb48';
update documents set doc_number = 'QTN-26-27-0068' where id = 'c544d3bb-e4d3-489f-bda7-a760a74d0ecd';
update documents set doc_number = 'QTN-26-27-0069' where id = 'f67eb1e6-84bc-47c7-8f34-428428810c6d';
update documents set doc_number = 'QTN-26-27-0070' where id = '0e35aae3-9498-4fba-b997-a94022a6a1bf';
update documents set doc_number = 'QTN-26-27-0071' where id = 'aa867040-b388-44fe-bdaf-ad6140614b94';
update documents set doc_number = 'QTN-26-27-0072' where id = '30cf6138-27f3-4899-98d6-afed3a7a6b45';

-- 5) Reconcile counters
update counters set last_number = 113 where doc_type = 'invoice' and financial_year = '26-27';
update counters set last_number = 88 where doc_type = 'order' and financial_year = '26-27';
update counters set last_number = 72 where doc_type = 'quotation' and financial_year = '26-27';

-- 6) Enforce uniqueness for sales documents (excludes purchases, which store
--    the supplier's own invoice number and are not globally unique).
create unique index if not exists documents_sales_doc_number_unique
  on documents (doc_number)
  where doc_type <> 'purchase';

commit;