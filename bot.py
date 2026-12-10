import logging
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.types import WebAppInfo, InlineKeyboardButton, InlineKeyboardMarkup
import asyncio
import os

logging.basicConfig(level=logging.INFO)

BOT_TOKEN = os.getenv('BOT_TOKEN', 'YOUR_BOT_TOKEN_HERE')
WEBAPP_URL = os.getenv('WEBAPP_URL', 'https://username.github.io/biblical-chronology/')

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

@dp.message(Command("start"))
async def cmd_start(message: types.Message):
    keyboard = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="🎮 Играть", web_app=WebAppInfo(url=WEBAPP_URL))]
    ])
    await message.answer(
        "👋 Добро пожаловать в \"Библейскую хронологию\"!\n\n"
        "Расположите события в правильном порядке.\n\n"
        "Нажмите кнопку, чтобы начать:",
        reply_markup=keyboard
    )

@dp.message(Command("help"))
async def cmd_help(message: types.Message):
    await message.answer(
        "📖 Как играть:\n"
        "1. Нажмите \"Играть\"\n"
        "2. Перетащите события в правильный порядок\n"
        "3. Нажмите \"Проверить\"\n\n"
        "/start - начать игру"
    )

async def main():
    if BOT_TOKEN == 'YOUR_BOT_TOKEN_HERE':
        print("⚠️  Замените BOT_TOKEN!")
        return
    print("✅ Бот запущен!")
    await bot.delete_webhook(drop_pending_updates=True)
    await dp.start_polling(bot)

if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n👋 Бот остановлен")
