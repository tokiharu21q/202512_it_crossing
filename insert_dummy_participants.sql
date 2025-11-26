-- Participantテーブルにダミーレコードを30件追加するSQL
-- SupabaseのTable EditorのSQL Editorで実行してください

INSERT INTO participants (id, name, affiliation, motivation, "totalPoints", "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), '参加者1', '株式会社A', '優勝を目指します！', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者2', '株式会社B', '楽しみです', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者3', '株式会社C', '頑張ります', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者4', '株式会社D', '1位を狙います', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者5', '株式会社E', '全力で挑みます', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者6', '株式会社F', '楽しんでいきます', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者7', '株式会社G', '勝利を目指します', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者8', '株式会社H', '頑張ります！', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者9', '株式会社I', '優勝したいです', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者10', '株式会社J', '楽しみです', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者11', '株式会社K', '頑張ります', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者12', '株式会社L', '1位を目指します', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者13', '株式会社M', '全力で挑みます', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者14', '株式会社N', '楽しんでいきます', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者15', '株式会社O', '勝利を目指します', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者16', '株式会社P', '頑張ります！', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者17', '株式会社Q', '優勝したいです', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者18', '株式会社R', '楽しみです', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者19', '株式会社S', '頑張ります', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者20', '株式会社T', '1位を目指します', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者21', '株式会社U', '全力で挑みます', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者22', '株式会社V', '楽しんでいきます', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者23', '株式会社W', '勝利を目指します', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者24', '株式会社X', '頑張ります！', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者25', '株式会社Y', '優勝したいです', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者26', '株式会社Z', '楽しみです', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者27', '株式会社AA', '頑張ります', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者28', '株式会社BB', '1位を目指します', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者29', '株式会社CC', '全力で挑みます', 0, NOW(), NOW()),
  (gen_random_uuid(), '参加者30', '株式会社DD', '楽しんでいきます', 0, NOW(), NOW());

