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

## 如何管理语言状态

### 何为语言状态?

即用户的偏好语言,如果没有处理,则当项目的默认语言为中文,但用户为英语者,每次打开网页都需要重新点选英语,十分痛苦.如果增加了语言状态管理,系统则会记住用户的偏好.

以存到localStorage中为例

1.用一个state来存储和同步当前localStorage中记录的偏好语言

2.具体来说分两步

```js
//惰性初始化
const [language, setLanguage] = useState<Language>(()=>localStorage.getItem(LANGUAGE_STORAGE_KEY));s ta z z
 //当state变更时同步localStorage
  useEffect(() => {
    void i18n.changeLanguage(language);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language])
```


