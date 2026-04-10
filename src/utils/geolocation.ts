/**
 * 浏览器定位工具函数
 * 使用浏览器原生 Geolocation API 获取当前位置经纬度
 */

export interface GeolocationResult {
  success: boolean;
  latitude?: number;
  longitude?: number;
  address?: string;
  error?: string;
}

/**
 * 获取浏览器当前位置
 * @returns Promise<GeolocationResult>
 */
export const getCurrentPosition = (): Promise<GeolocationResult> => {
  return new Promise((resolve) => {
    // 检查浏览器是否支持 Geolocation API
    if (!navigator.geolocation) {
      resolve({
        success: false,
        error: '您的浏览器不支持定位功能',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          success: true,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        let errorMessage = '获取定位失败';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = '定位权限被拒绝，请在浏览器设置中允许定位';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = '无法获取位置信息';
            break;
          case error.TIMEOUT:
            errorMessage = '获取定位超时';
            break;
        }
        resolve({
          success: false,
          error: errorMessage,
        });
      },
      {
        enableHighAccuracy: true, // 高精度
        timeout: 10000, // 超时时间 10秒
        maximumAge: 0, // 不使用缓存
      }
    );
  });
};

/**
 * 格式化经纬度为可读字符串
 * @param latitude 纬度
 * @param longitude 经度
 * @returns 格式化的字符串
 */
export const formatCoordinates = (latitude?: number, longitude?: number): string => {
  if (latitude === undefined || longitude === undefined) {
    return '-';
  }
  return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
};

/**
 * 将经纬度转换为百度地图链接
 * @param latitude 纬度
 * @param longitude 经度
 * @returns 百度地图链接
 */
export const getBaiduMapUrl = (latitude?: number, longitude?: number): string => {
  if (latitude === undefined || longitude === undefined) {
    return '';
  }
  return `https://map.baidu.com/@${longitude},${latitude},16z`;
};

/**
 * 将经纬度转换为高德地图链接
 * @param latitude 纬度
 * @param longitude 经度
 * @returns 高德地图链接
 */
export const getGaodeMapUrl = (latitude?: number, longitude?: number): string => {
  if (latitude === undefined || longitude === undefined) {
    return '';
  }
  return `https://uri.amap.com/marker?position=${longitude},${latitude}`;
};
