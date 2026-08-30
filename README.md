## 如何引入国际化

1. 创建i18n.ts配置文件,配置好支持的语系,默认语言等配置项

2. 创建locales文件夹,并在该目录下存放支持语系的json文件

3. 在组件中使用useTranslation引入t函数,i18n属性,t函数用于翻译国际化key,i8n属性用于判断当前所处语系及切换语系

```jsx
<button
            className={i18n.language === "en" ? "active" : ""}
            onClick={() => i18n.changeLanguage("en")}
            type="button"
          >
            {t("english")}
 </button>
```


