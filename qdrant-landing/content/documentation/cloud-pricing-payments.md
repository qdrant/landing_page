---
title: Billing
short_description: "Understand Qdrant Cloud pricing for clusters and Serverless, and pay by credit card or AWS, GCP, or Azure Marketplace."
description: "Qdrant Cloud billing explained: clusters are priced on CPU, memory, and disk, and Serverless on usage. Pay by credit card or through AWS, GCP, and Azure Marketplaces."
weight: 256
partition: deploy
aliases:
  - /documentation/aws-marketplace/
  - /documentation/gcp-marketplace/
  - /documentation/azure-marketplace/
  - /documentation/cloud/pricing-payments/
---

# Qdrant Cloud Billing & Payments

Qdrant dedicated clusters in Qdrant Cloud are priced based on CPU, memory, and disk storage usage. To get a clearer idea for the pricing structure, based on the amounts of vectors you want to store, please use our [Pricing Calculator](https://cloud.qdrant.io/calculator). Qdrant Serverless is priced on usage: what you store, read, and write.

## What You Pay For

| Item | How it is billed |
|---|---|
| Cluster | CPU, memory, and disk. Free clusters need no credit card. Estimate with the [Pricing Calculator](https://cloud.qdrant.io/calculator) |
| Multi-AZ clusters (Premium) | At a higher rate than single-AZ clusters, to cover the cost of traffic between zones |
| Serverless space | Storage, reads, data returned, and writes. See [What You Pay For](/documentation/serverless/architecture/#what-you-pay-for) |
| Backups | On AWS and GCP, backups are incremental, so each one stores only the data that changed since the previous one. On Azure, the cost is half of the disk usage when the backup was taken. See [Backups](/documentation/cloud/backups/#backup-considerations) |
| Paid inference models | Per 1,000,000 tokens that the model processes. Free models cost nothing. External providers bill you directly through your own API key. See [Inference](/documentation/cloud/inference/) |
| Premium | Premium tier rates under a committed-spend contract with an annual minimum. See [Premium Tier](/documentation/cloud-premium/) |

You can attach a [label](/documentation/cloud/configure-cluster/#adding-labels-to-a-cluster) to a cluster and use it for cost attribution in consumption reports.

## Pricing

For an overview of Qdrant Cloud plans and tiers, see the [Pricing page](/pricing/). The Console, the CLI, and the API show the prices for a specific configuration and region, and what your clusters and spaces used and cost.

### Dedicated Clusters

A dedicated cluster is billed hourly for the resources of its nodes: CPU, memory, and disk. The price depends on the node configuration, the number of nodes, and the cloud provider and region.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

When you create a cluster in the [Qdrant Cloud Console](https://cloud.qdrant.io/), the Console shows the price per node and the total per month for the configuration you choose. Backups are billed separately. To estimate a price without creating a cluster, use the [Pricing Calculator](https://cloud.qdrant.io/calculator).

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

To list the node configurations available in a region, with their hourly price, use `qcloud package list`:

```bash
qcloud package list --cloud-provider aws --cloud-region eu-central-1
```

{{< /tab >}}
{{< tab label="Cloud API" >}}

To list the node configurations available in a region, with their hourly price, use `GET /api/booking/v1/accounts/{account_id}/packages`.

{{< /tab >}}
{{< /tabs >}}

To see what a cluster used and what it cost:

{{< tabs >}}
{{< tab label="Cloud Console" >}}

Go to **Billing** and open the **Usages** tab. The usage breakdown shows the charges for each month and each cluster, per item, such as the cluster itself and its backup storage. You can filter by cluster and period, and download a usage summary.

{{< /tab >}}
{{< tab label="Cloud API" >}}

To see the usage and charges per cluster, use `GET /api/metering/v1/accounts/{account_id}/usage-breakdown`. This needs the `read:payment_information` [permission](/documentation/cloud-account-setup/permission-reference/).

{{< /tab >}}
{{< /tabs >}}

### Serverless

To see the rates before you create a space, start creating it in the [Qdrant Cloud Console](https://cloud.qdrant.io/) and choose a region. Before you confirm, the Console shows the rates for that region: storage, written and indexed data, and cached and uncached reads, each per GiB. Creating a space is free. You're charged for usage once you create collections. Usage is metered per minute.

To see what a space used and what it cost:

{{< tabs >}}
{{< tab label="Cloud Console" >}}

The **Metrics** tab of a space shows its usage over a time range you choose: search and write requests, points, and storage. See [View Metrics](/documentation/serverless/monitoring/#view-metrics).

The space's [Max Monthly Spend](/documentation/serverless/spaces/#max-monthly-spend-for-searches-and-writes) section shows what searches and writes have cost so far this month.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

To see the usage and charges per space and billable item, use `qcloud serverless usage`:

```bash
qcloud serverless usage
```

This shows the current month so far. Add `--month YYYY-MM` for a past month.

This needs the `read:payment_information` [permission](/documentation/cloud-account-setup/permission-reference/).

{{< /tab >}}
{{< tab label="Cloud API" >}}

To see the usage and charges per space and billable item, use `GET /api/metering/v1/accounts/{account_id}/usage-breakdown`. This needs the `read:payment_information` [permission](/documentation/cloud-account-setup/permission-reference/).

{{< /tab >}}
{{< /tabs >}}

## Billing

You can pay for your Qdrant Cloud dedicated clusters and Serverless spaces either with a credit card or through an AWS, GCP, or Azure Marketplace subscription.

Your payment method is charged at the beginning of each month for the previous month's usage. There is no difference in pricing between the different payment methods.

If a payment fails, your paid clusters and Serverless spaces can be suspended. See [Suspensions](#suspensions).

If you choose to pay through a marketplace, the Qdrant Cloud usage costs are added as \\$0.01 Resource Usage Units to your existing billing for your cloud provider services.
E.g. if you create a Qdrant Cluster that costs \\$85 in a month, 8,500 Resource Usage Units for Qdrant Cloud will be added to your cloud provider bill.  A detailed breakdown of your usage is available in the Qdrant Cloud Console.

Note: Even if you pay using a marketplace subscription, your dedicated clusters and Serverless spaces will still be deployed into Qdrant-owned infrastructure. You still set them up and manage them in the Qdrant Cloud Console.

Note: If you choose to pay for your Qdrant Cloud clusters through a cloud provider marketplace, Qdrant Cluster creation is limited to paid clusters in regions of this cloud provider only. This is due to compliance requirements of the cloud provider. If you wish to run clusters in other regions or on other cloud providers, you can create additional accounts using a different payment method.

If you wish to deploy Qdrant dedicated clusters into your own environment from Qdrant Cloud then we recommend our [Hybrid Cloud](/documentation/hybrid-cloud/) solution.

![Payment Options](/documentation/cloud/payment-options.png)

### Credit Card

Credit card payments are processed through Stripe. To set up a credit card, go to the Billing Details screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/), select **Credit Card** as the payment method, and enter your credit card details.

### AWS Marketplace

Our [AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-rtphb42tydtzg) listing streamlines access to Qdrant for users who rely on Amazon Web Services for hosting and application development.

To subscribe: 

1. Go to Billing Details screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/)
2. Select **AWS Marketplace** as the payment method. You will be redirected to the AWS Marketplace listing for Qdrant.
3. Click **View purchase options**. 
4. On the next screen, under Purchase, click **Subscribe**.
5. Up top, on the green banner, click **Set up your account**.

You will be redirected to the Billing Details screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/). From there you can start to create Qdrant dedicated clusters and Serverless spaces.

### GCP Marketplace

Our [GCP Marketplace](https://console.cloud.google.com/marketplace/product/qdrant-public/qdrant) listing streamlines access to Qdrant for users who rely on the Google Cloud Platform for hosting and application development. 

To subscribe:

1. Go to Billing Details screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/)
2. Select **GCP Marketplace** as the payment method. You will be redirected to the GCP Marketplace listing for Qdrant.
3. Select **Subscribe**. (If you have already subscribed, select **Manage on Provider**.)
4. On the next screen, choose options as required, and select **Subscribe**.
5. On the pop-up window that appears, select **Sign up with Qdrant**.

You will be redirected to the Billing Details screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/). From there you can start to create Qdrant dedicated clusters and Serverless spaces.

### Azure Marketplace

Our [Azure Marketplace](https://portal.azure.com/#view/Microsoft_Azure_Marketplace/GalleryItemDetailsBladeNopdl/id/qdrantsolutionsgmbh1698769709989.qdrant-db/selectionMode~/false/resourceGroupId//resourceGroupLocation//dontDiscardJourney~/false/selectedMenuId/home/launchingContext~/%7B%22galleryItemId%22%3A%22qdrantsolutionsgmbh1698769709989.qdrant-dbqdrant_cloud_unit%22%2C%22source%22%3A%5B%22GalleryFeaturedMenuItemPart%22%2C%22VirtualizedTileDetails%22%5D%2C%22menuItemId%22%3A%22home%22%2C%22subMenuItemId%22%3A%22Search%20results%22%2C%22telemetryId%22%3A%221df5537b-8b29-4200-80ce-0cd38c7e0e56%22%7D/searchTelemetryId/6b44fb90-7b9c-4286-aad8-59f88f3cc2ff) listing streamlines access to Qdrant for users who rely on Microsoft Azure for hosting and application development.

To subscribe:

1. Go to Billing Details screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/)
2. Select **Azure Marketplace** as the payment method. You will be redirected to the Azure Marketplace listing for Qdrant.
3. Select **Subscribe**.
4. On the next screen, choose options as required, and select **Review + Subscribe**.
5. After reviewing all settings, select **Subscribe**.
6. Once the SaaS subscription is created, select **Configure account now**.
   
You will be redirected to the Billing Details screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/). From there you can start to create Qdrant dedicated clusters and Serverless spaces.

<span id="cluster-suspensions"></span>
## Suspensions

When a payment fails, it will be retried several times. If it still fails after the retries, you receive a suspension notice, and your clusters and Serverless spaces are suspended 48 hours later. If you don't reactivate them, you get a deletion warning seven days after suspension. Clusters and spaces are deleted seven days after that.

Free clusters can also be suspended. A free cluster is suspended after one week without use. If you don't reactivate it, it's deleted three weeks after the suspension notice. Paid clusters are never suspended for inactivity.

A suspended cluster can't serve requests. Its data is kept until the cluster is deleted, but scheduled backups don't run. A suspended space rejects all reads and writes. Its data is kept until the space is deleted. Once deleted, a cluster or space can't be recovered.

### Reactivate a Suspended Cluster

How you reactivate a cluster depends on why it was suspended.

#### Free Clusters

In the [Qdrant Cloud Console](https://cloud.qdrant.io/), open the cluster and select **Reactivate your cluster**, or select **Reactivate** in the cluster list. You can also use the [Cloud CLI](/documentation/cloud-automation/cloud-cli/) (`qcloud cluster unsuspend <CLUSTER_ID>`) or the [Cloud API](/documentation/cloud-automation/cloud-api/) (`POST /clusters/<CLUSTER_ID>/unsuspend`).

#### Paid Clusters

When Qdrant suspends your clusters for a failed payment, it removes the card on file. To reactivate your clusters:

1. On the **Billing Details** screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/), add a credit card. Use a different card from the one that failed.
2. In the cluster list, select **Reactivate** for each suspended cluster. Adding a card doesn't automatically reactivate your clusters.

Qdrant charges the outstanding balance to the new card in its next daily billing run, so you don't need to pay it separately. If that payment fails, your clusters can be suspended again.

If you pay through the AWS, GCP, or Azure Marketplace, the same timeline applies. To reactivate your clusters, switch to a different, valid payment method on the **Billing Details** screen, then reactivate each cluster. If reactivation still fails, contact [Qdrant Support](https://support.qdrant.io/).

### Reactivate a Suspended Space

On the **Billing Details** screen in the [Qdrant Cloud Console](https://cloud.qdrant.io/), add a valid payment method. Your spaces are reactivated automatically.
