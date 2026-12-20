
### 4M PSRAM 下 省内存相关修改指引
- 1. 使用背景： 当用户使用HX3508C等小内存芯片，且接比较大的屏，软件需要预留更多的内存供拍照/录像使用。
- 2. 修改方法：
-  (1). 将 mcu/boot/inc/hx350x.ld 文件备份，然后使用该文件夹下的 hx350x.ld 进行替换 
       -->该部分修改可以节省代码空间
-  (2). mcu/boot/inc/hx350x_cfg.h文件中，增加宏定义
       #define  RUN_SPIF
-  (3). user_config_tab.c文件中，hardware_setup结构体中，将 lcd_ui_frame_reduce 配置为 1
- 3. 注意事项：
- (1). 有可能剩余内存不够，用户可以先开机调用 hal_sysMemPrint(); 查看剩余内存
- (2). dev/usb/husb/husb_api.h文件中：
-     A. 适当修改 _UVC_JPG_CACHE_SIZE_HIGH， 可改为 (100*1024L)
-         确保复杂场景下不会报 “Frame overflow” 错误，否则需要继续加大配置
-     B. 将 UVC_CACHE_NUM 修改为 3
- (3). 如果需要拍照/录像，需要修改 宏 HAL_USENSOR_SAVE_CARD_DIRECT 为 1 或 2