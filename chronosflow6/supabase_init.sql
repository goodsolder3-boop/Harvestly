-- 创建用户信息表 (用于存储除了账号密码以外的注册信息)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text,
  avatar_url text,
  monthly_salary numeric default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 开启行级安全策略 (RLS)
alter table public.profiles enable row level security;

-- 允许用户查看自己的个人资料
create policy "Users can view own profile" 
  on public.profiles for select 
  using ( auth.uid() = id );

-- 允许用户更新自己的个人资料
create policy "Users can update own profile" 
  on public.profiles for update 
  using ( auth.uid() = id );

-- 允许用户插入自己的个人资料
create policy "Users can insert own profile" 
  on public.profiles for insert 
  with check ( auth.uid() = id );

-- 创建一个触发器，在 auth.users 插入新用户时自动创建 profile 记录
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, username, avatar_url, monthly_salary)
  values (
    new.id, 
    new.raw_user_meta_data->>'username', 
    new.raw_user_meta_data->>'avatar',
    (new.raw_user_meta_data->>'salary')::numeric
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
