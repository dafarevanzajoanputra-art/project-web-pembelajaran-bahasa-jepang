-- Jalankan SETELAH tema lolos pratinjau di web. Mengulang economy.sql akan
-- mengembalikan aktif = false, jadi jalankan file ini lagi sesudahnya.
update public.shop_items set aktif = true where kategori = 'tema';
