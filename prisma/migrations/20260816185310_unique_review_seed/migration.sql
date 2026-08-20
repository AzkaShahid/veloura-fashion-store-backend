/*
  Warnings:

  - A unique constraint covering the columns `[productId,comment]` on the table `Review` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Review_productId_comment_key" ON "Review"("productId", "comment");
